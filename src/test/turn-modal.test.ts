import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useGamePhases } from '../hooks/useGamePhases';
import type { GameState, Player } from '../types/gameTypes';

const player = (id: number, name: string): Player => ({
  id,
  name,
  role: 'civilian',
  word: 'Kopi',
  cardIndex: -1,
  hasRevealed: false,
  isEliminated: false,
});

const stateWith = (players: Player[], currentPlayerIndex: number): GameState => ({
  phase: 'card-selection',
  undercoverCount: 1,
  mrWhiteCount: 0,
  currentPlayerIndex,
  selectedCard: 0,
  players,
  round: 1,
  gameWords: { civilian: 'Kopi', undercover: 'Teh' },
  playerOrder: [],
  selectedPlayerToEliminate: null,
  eliminatedPlayer: null,
  winner: null,
  mrWhiteGuess: '',
  showingWord: false,
});

describe('passing the phone between players', () => {
  const revealAndAdvance = (players: Player[], currentPlayerIndex: number) => {
    const openModal = vi.fn();
    const updateGameState = vi.fn();
    const { result } = renderHook(() =>
      useGamePhases(
        stateWith(players, currentPlayerIndex),
        updateGameState,
        vi.fn(),
        vi.fn(),
        openModal,
        vi.fn()
      )
    );

    result.current.handleWordRevealNext(players.length);

    return { openModal, updateGameState };
  };

  it.each([
    ['has a name', 'Budi'],
    // PassPhoneScreen shows "pemain 2" here, never the previous player's name.
    ['has no name yet', ''],
  ])('covers the screen when the next player %s', (_, nextName) => {
    const { openModal, updateGameState } = revealAndAdvance([player(1, 'Ana'), player(2, nextName)], 0);

    expect(openModal).toHaveBeenCalledWith('showTurnModal');
    expect(updateGameState).toHaveBeenCalledWith(expect.objectContaining({ currentPlayerIndex: 1 }));
  });

  it('finishes dealing after the last player reveals', () => {
    const { openModal, updateGameState } = revealAndAdvance([player(1, 'Ana'), player(2, 'Budi')], 1);

    expect(openModal).not.toHaveBeenCalledWith('showTurnModal');
    expect(updateGameState).toHaveBeenCalledWith(expect.objectContaining({ phase: 'ready' }));
  });
});
