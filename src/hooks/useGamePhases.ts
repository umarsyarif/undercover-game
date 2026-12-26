import { useCallback } from 'react';
import { GameLogic } from '../services/gameLogic';
import type { GameState } from '../types/gameTypes';
import type { ModalName } from './useModalManager';

export const useGamePhases = (
  gameState: GameState,
  updateGameState: (updates: Partial<GameState>) => void,
  checkWinConditions: () => 'civilian' | 'undercover' | 'mrwhite' | null,
  declareWinner: (winner: 'civilian' | 'undercover' | 'mrwhite') => void,
  openModal: (modalName: ModalName) => void,
  closeModal: (modalName: ModalName) => void
) => {

  const currentPlayerNeedsName = () =>
    !gameState.players[gameState.currentPlayerIndex]?.name.trim();

  // Handle card selection
  const handleCardSelect = (cardIndex: number) => {
    const isCardTaken = gameState.players.some(p => p.cardIndex === cardIndex);
    if (isCardTaken) return;

    if (currentPlayerNeedsName()) {
      updateGameState({ selectedCard: cardIndex });
      openModal('showNameModal');
      return;
    }

    // Names are already known, so claim the card and go straight to the word.
    const updatedPlayers = gameState.players.map((player, index) =>
      index === gameState.currentPlayerIndex ? { ...player, cardIndex } : player
    );

    updateGameState({ players: updatedPlayers, selectedCard: cardIndex });
    openModal('showWordModal');
  };

  // Handle name submission
  const handleNameSubmit = (playerName: string) => {
    if (!playerName.trim() || gameState.selectedCard === null) return;

    const selectedCard = gameState.selectedCard;
    const updatedPlayers = gameState.players.map((player, index) =>
      index === gameState.currentPlayerIndex
        ? { ...player, name: playerName.trim(), cardIndex: selectedCard }
        : player
    );

    updateGameState({ players: updatedPlayers });

    closeModal('showNameModal');
    openModal('showWordModal');
  };

  // Handle word reveal next
  const handleWordRevealNext = (totalPlayers: number) => {
    if (gameState.selectedCard === null) return;

    const selectedCard = gameState.selectedCard;
    const updatedPlayers = gameState.players.map((player, index) =>
      index === gameState.currentPlayerIndex
        ? { ...player, hasRevealed: true, cardIndex: selectedCard }
        : player
    );

    closeModal('showWordModal');

    const nextIndex = gameState.currentPlayerIndex + 1;

    if (nextIndex < totalPlayers) {
      updateGameState({
        currentPlayerIndex: nextIndex,
        selectedCard: null,
        players: updatedPlayers
      });
      // Covers the screen until the next player has the phone.
      openModal('showTurnModal');
    } else {
      updateGameState({
        phase: 'ready',
        currentPlayerIndex: 0,
        players: updatedPlayers
      });
    }
  };

  // Handle turn modal next
  const handleTurnModalNext = () => {
    closeModal('showTurnModal');
    // The player will now select a card from the card selection screen
  };

  // Everyone has seen their word
  const handleStartDescription = () => {
    updateGameState({ phase: 'description' });
  };

  // Handle go to voting
  const handleGoToVoting = () => {
    updateGameState({
      phase: 'voting',
      selectedPlayerToEliminate: null
    });
  };

  // Handle player selection for elimination
  const handlePlayerSelect = (playerId: number) => {
    updateGameState({ selectedPlayerToEliminate: playerId });
  };

  // Handle player elimination
  const handleEliminatePlayer = () => {
    if (gameState.selectedPlayerToEliminate === null) return;

    const playerToEliminate = gameState.players.find(p => p.id === gameState.selectedPlayerToEliminate);
    if (!playerToEliminate) return;

    const updatedPlayers = gameState.players.map(p => 
      p.id === gameState.selectedPlayerToEliminate 
        ? { ...p, isEliminated: true }
        : p
    );

    updateGameState({
      players: updatedPlayers,
      eliminatedPlayer: playerToEliminate
    });

    closeModal('showConfirmEliminationModal');
    openModal('showEliminationModal');
  };

  // Handle elimination confirmation
  const handleEliminationConfirm = () => {
    closeModal('showEliminationModal');

    if (gameState.eliminatedPlayer?.role === 'mrwhite') {
      // Mr. White gets one chance to guess the civilian word.
      updateGameState({ phase: 'mr-white-guess' });
      return;
    }

    if (checkWinConditions()) return;

    // No winner yet: start the next round of descriptions.
    GameLogic.startNewRound();
    updateGameState({
      phase: 'description',
      round: gameState.round + 1,
      eliminatedPlayer: null,
      selectedPlayerToEliminate: null
    });
  };

  // Handle Mr. White guess
  const handleMrWhiteGuess = useCallback(() => {
    if (GameLogic.isCorrectGuess(gameState)) {
      // declareWinner, not updateGameState — ending the game must also mark the
      // pair as played, or "Lanjut" can draw it again.
      declareWinner('mrwhite');
      return;
    }

    // Say so before whichever screen comes next.
    openModal('showWrongGuessModal');

    // Mr. White is already eliminated, so the remaining players may already
    // satisfy a win condition — check before starting a new round.
    if (checkWinConditions()) return;

    GameLogic.startNewRound();
    updateGameState({
      mrWhiteGuess: '',
      phase: 'description',
      round: gameState.round + 1,
      // eliminatedPlayer stays: the wrong-guess screen still names them.
      selectedPlayerToEliminate: null
    });
  }, [
    gameState,
    updateGameState,
    openModal,
    checkWinConditions,
    declareWinner
  ]);

  // Handle phase transitions
  const goToPhase = (phase: GameState['phase']) => {
    updateGameState({ phase });
  };

  // Handle back to description from voting
  const handleBackToDescription = () => {
    updateGameState({ phase: 'description' });
  };

  return {
    handleCardSelect,
    handleNameSubmit,
    handleWordRevealNext,
    handleTurnModalNext,
    handleStartDescription,
    handleGoToVoting,
    handlePlayerSelect,
    handleEliminatePlayer,
    handleEliminationConfirm,
    handleMrWhiteGuess,
    goToPhase,
    handleBackToDescription
  };
};
