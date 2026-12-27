import { useEffect, useState } from 'react';
import { CardSelectionPhase } from './components/CardSelectionPhase';
import { ConfirmSheet } from './components/ConfirmSheet';
import { DescriptionPhase } from './components/DescriptionPhase';
import { GameOverPhase } from './components/GameOverPhase';
import { MrWhiteGuessPhase, WrongGuessScreen } from './components/MrWhiteGuess';
import { NameScreen } from './components/NameScreen';
import { PassPhoneScreen } from './components/PassPhoneScreen';
import { PlayerSetup } from './components/PlayerSetup';
import { ReadyScreen } from './components/ReadyScreen';
import { RoleRevealScreen } from './components/RoleRevealScreen';
import { RulesSheet } from './components/RulesSheet';
import { SecretWordScreen } from './components/SecretWordScreen';
import { VotingPhase } from './components/VotingPhase';
import { WordManagementModal } from './components/WordManagementModal';
import { useGamePhases } from './hooks/useGamePhases';
import { useGameState } from './hooks/useGameState';
import { useModalManager } from './hooks/useModalManager';
import { usePlayerManagement } from './hooks/usePlayerManagement';
import { useWordManagement } from './hooks/useWordManagement';
import { GameLogic } from './services/gameLogic';
import { loadGame, saveGame } from './services/savedGame';
import { WordService } from './services/wordService';
import type { GameState } from './types/gameTypes';

/** Reopening the app goes straight back to the step it was closed on. */
const resumeGame = () => {
  const saved = loadGame();
  if (saved) GameLogic.restoreSpeakingOrder(saved.speakingOrder);
  return saved;
};

function App() {
  const [saved] = useState(resumeGame);
  const { gameState, updateGameState, initializeGame, resetGame, checkWinConditions, declareWinner, getRandomWordPair } = useGameState(saved?.gameState);
  const { modals, openModal, closeModal, closeAllModals } = useModalManager(saved?.modals);
  const playerManagement = usePlayerManagement(
    saved
      ? {
          totalPlayers: saved.gameState.players.length,
          undercover: saved.gameState.undercoverCount,
          mrWhite: saved.gameState.mrWhiteCount,
        }
      : undefined
  );
  const wordManagement = useWordManagement();
  const gamePhases = useGamePhases(
    gameState,
    updateGameState,
    checkWinConditions,
    declareWinner,
    openModal,
    closeModal
  );

  // After every step. Rendering picks the first speaker, so by now it is known.
  useEffect(() => {
    saveGame({ gameState, modals, speakingOrder: GameLogic.getSpeakingOrder() });
  }, [gameState, modals]);

  // The word sheet either tops up the pool from setup, or stands between the
  // players and a game that has no words left to deal.
  const [wordsStartGame, setWordsStartGame] = useState(false);

  const openWordsToPlay = () => {
    setWordsStartGame(true);
    openModal('showWordManagementModal');
  };

  const openWordsToManage = () => {
    setWordsStartGame(false);
    openModal('showWordManagementModal');
  };

  const actions = {
    onHelp: () => openModal('showRulesModal'),
    onLeave: () => openModal('showLeaveModal'),
  };

  const hasNamedPlayers = gameState.players.some(p => p.name.trim() !== '');

  /** Dealing starts over, so the phone has to go back to the first player. */
  const passToFirstPlayer = () => {
    if (hasNamedPlayers) openModal('showTurnModal');
  };

  const handleStart = () => {
    if (!playerManagement.isStartButtonEnabled()) return;
    const result = initializeGame(playerManagement.getPlayerConfig());
    if (!result.success) openWordsToPlay();
  };

  const handleRefreshWords = () => {
    closeModal('showChangeWordsModal');
    wordManagement.handleRefreshWords(
      gameState,
      updates => {
        updateGameState(updates);
        passToFirstPlayer();
      },
      openWordsToPlay
    );
  };

  const handleWordsUpdated = () => {
    if (!wordsStartGame) return;

    // Players asked for different words, so don't deal the same pair again.
    if (wordManagement.getAvailableWordCount() > 1) {
      WordService.markWordAsPlayed(gameState.gameWords.civilian, gameState.gameWords.undercover);
    }

    // Names are carried over by initializeGame when a game is in progress.
    const result = initializeGame(playerManagement.getPlayerConfig(), hasNamedPlayers);
    if (result.success) passToFirstPlayer();
  };

  const handleBackToSetup = () => {
    closeAllModals();
    resetGame();
  };

  const handleContinueWithSamePlayers = () => {
    GameLogic.resetRandomStart();

    const newWordPair = getRandomWordPair();
    if (!newWordPair) {
      openWordsToPlay();
      return;
    }

    const newPlayers = GameLogic.generatePlayers(
      gameState.players.length,
      gameState.undercoverCount,
      gameState.mrWhiteCount,
      newWordPair
    );

    const freshGame: Partial<GameState> = {
      phase: 'card-selection',
      currentPlayerIndex: 0,
      selectedCard: null,
      players: gameState.players.map((player, index) => ({
        ...(newPlayers.find(p => p.id === player.id) || newPlayers[index]),
        id: player.id,
        name: player.name,
      })),
      round: 1,
      gameWords: newWordPair,
      selectedPlayerToEliminate: null,
      eliminatedPlayer: null,
      winner: null,
      mrWhiteGuess: '',
      showingWord: false,
    };

    updateGameState(freshGame);
    passToFirstPlayer();
  };

  const selectedPlayer = gameState.players.find(p => p.id === gameState.selectedPlayerToEliminate);

  const renderDealing = () => {
    const player = GameLogic.getCurrentPlayer(gameState);
    if (!player) return null;

    // Keyed by player so nothing typed or revealed can reach the next one.
    if (modals.showTurnModal) {
      return <PassPhoneScreen key={player.id} {...actions} player={player} onReady={gamePhases.handleTurnModalNext} />;
    }

    if (modals.showWordModal) {
      return (
        <SecretWordScreen
          key={player.id}
          {...actions}
          player={player}
          onDone={() => gamePhases.handleWordRevealNext(gameState.players.length)}
        />
      );
    }

    if (modals.showNameModal) {
      return (
        <NameScreen
          key={player.id}
          player={player}
          takenNames={gameState.players.filter(p => p.id !== player.id && p.name).map(p => p.name)}
          onSubmit={gamePhases.handleNameSubmit}
          onBack={() => closeModal('showNameModal')}
          onHelp={actions.onHelp}
        />
      );
    }

    return (
      <CardSelectionPhase
        {...actions}
        players={gameState.players}
        currentPlayer={player}
        isRefreshing={wordManagement.isRefreshing}
        onCardSelect={gamePhases.handleCardSelect}
        onRefreshWords={() =>
          // Only worth asking once somebody would have to look again.
          gameState.players.some(p => p.hasRevealed) ? openModal('showChangeWordsModal') : handleRefreshWords()
        }
      />
    );
  };

  const renderScreen = () => {
    // Shown first because a wrong guess has already moved the game on, to
    // either the next round or the results.
    if (modals.showWrongGuessModal && gameState.eliminatedPlayer) {
      return (
        <WrongGuessScreen player={gameState.eliminatedPlayer} onContinue={() => closeModal('showWrongGuessModal')} />
      );
    }

    switch (gameState.phase) {
      case 'setup':
        return (
          <PlayerSetup
            totalPlayers={playerManagement.totalPlayers}
            civilians={playerManagement.civilians}
            undercover={playerManagement.undercover}
            mrWhite={playerManagement.mrWhite}
            onTotalPlayersChange={playerManagement.handleTotalPlayersChange}
            onUndercoverChange={playerManagement.handleUndercoverChange}
            onMrWhiteChange={playerManagement.handleMrWhiteChange}
            canIncreaseUndercover={playerManagement.canIncreaseUndercover()}
            canDecreaseUndercover={playerManagement.canDecreaseUndercover()}
            canIncreaseMrWhite={playerManagement.canIncreaseMrWhite()}
            canDecreaseMrWhite={playerManagement.canDecreaseMrWhite()}
            canStart={playerManagement.isStartButtonEnabled()}
            onStart={handleStart}
            availableWords={wordManagement.getAvailableWordCount()}
            onManageWords={openWordsToManage}
            onHelp={actions.onHelp}
          />
        );

      case 'card-selection':
        return renderDealing();

      case 'ready':
        return <ReadyScreen {...actions} players={gameState.players} onStart={gamePhases.handleStartDescription} />;

      case 'description':
        return (
          <DescriptionPhase
            {...actions}
            orderedPlayers={GameLogic.getDescriptionPhaseOrder(gameState.players).filter(p => !p.isEliminated)}
            round={gameState.round}
            remaining={GameLogic.getRemainingCounts(gameState.players)}
            onGoToVoting={gamePhases.handleGoToVoting}
          />
        );

      case 'voting':
        if (modals.showEliminationModal && gameState.eliminatedPlayer) {
          return (
            <RoleRevealScreen
              player={gameState.eliminatedPlayer}
              round={gameState.round}
              isGameOver={GameLogic.checkWinConditions(gameState.players) !== null}
              onContinue={gamePhases.handleEliminationConfirm}
              onHelp={actions.onHelp}
            />
          );
        }
        return (
          <VotingPhase
            sortedPlayers={GameLogic.getVotingPhaseOrder(gameState.players)}
            selectedPlayer={selectedPlayer}
            round={gameState.round}
            onBack={gamePhases.handleBackToDescription}
            onHelp={actions.onHelp}
            onPlayerSelect={gamePhases.handlePlayerSelect}
            onEliminate={() => openModal('showConfirmEliminationModal')}
          />
        );

      case 'mr-white-guess':
        return (
          gameState.eliminatedPlayer && (
            <MrWhiteGuessPhase
              player={gameState.eliminatedPlayer}
              guess={gameState.mrWhiteGuess}
              onGuessChange={mrWhiteGuess => updateGameState({ mrWhiteGuess })}
              onSubmit={gamePhases.handleMrWhiteGuess}
              onHelp={actions.onHelp}
            />
          )
        );

      case 'game-over':
        return (
          gameState.winner && (
            <GameOverPhase
              gameState={gameState}
              winner={gameState.winner}
              onPlayAgain={handleContinueWithSamePlayers}
              onChangePlayers={handleBackToSetup}
            />
          )
        );
    }
  };

  return (
    <>
      {renderScreen()}

      <RulesSheet isOpen={modals.showRulesModal} onClose={() => closeModal('showRulesModal')} />
      <WordManagementModal
        isOpen={modals.showWordManagementModal}
        onClose={() => closeModal('showWordManagementModal')}
        onWordsUpdated={handleWordsUpdated}
        isBlockingGame={wordsStartGame}
      />
      <ConfirmSheet
        isOpen={modals.showLeaveModal}
        isDestructive
        title="Keluar dari permainan?"
        description="Semua kartu dan ronde akan hilang."
        confirmLabel="Keluar"
        cancelLabel="Lanjut main"
        onConfirm={handleBackToSetup}
        onCancel={() => closeModal('showLeaveModal')}
      />
      <ConfirmSheet
        isOpen={modals.showChangeWordsModal}
        title="Ganti pasangan kata?"
        description="Semua pemain harus melihat kata lagi."
        confirmLabel="Ganti kata"
        cancelLabel="Batal"
        onConfirm={handleRefreshWords}
        onCancel={() => closeModal('showChangeWordsModal')}
      />
      <ConfirmSheet
        isOpen={modals.showConfirmEliminationModal}
        title={`Keluarkan ${selectedPlayer?.name}?`}
        description="Ini tidak bisa dibatalkan."
        confirmLabel="Ya, keluarkan"
        cancelLabel="Batal"
        onConfirm={gamePhases.handleEliminatePlayer}
        onCancel={() => closeModal('showConfirmEliminationModal')}
      />
    </>
  );
}

export default App;
