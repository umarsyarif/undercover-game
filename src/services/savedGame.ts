import type { GamePhase, GameState } from '../types/gameTypes';
import type { ModalState } from '../hooks/useModalManager';
import type { SpeakingOrder } from './gameLogic';

const STORAGE_KEY = 'undercover.savedGame';

/** Raise this when the saved shape changes, so that older saves are dropped. */
const FORMAT = 1;

/** Long enough for a whole evening; the next day starts fresh. */
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

const PHASES: GamePhase[] = ['card-selection', 'ready', 'description', 'voting', 'mr-white-guess', 'game-over'];

/**
 * Some steps of a game are kept as modals. The rest are sheets on top of the
 * game, which are simply closed after reopening.
 */
const STEPS = ['showNameModal', 'showWordModal', 'showTurnModal', 'showEliminationModal', 'showWrongGuessModal'] as const;

export interface SavedGame {
  gameState: GameState;
  modals: Partial<ModalState>;
  speakingOrder: SpeakingOrder;
}

/**
 * Keeps the game in progress on the phone, which may close the app at any time.
 * Storage can be full or blocked. The game then goes on without being saved.
 */
export const saveGame = ({ gameState, modals, speakingOrder }: SavedGame): void => {
  try {
    if (gameState.phase === 'setup') {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const steps = Object.fromEntries(STEPS.map(step => [step, modals[step]]));
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ format: FORMAT, savedAt: Date.now(), gameState, modals: steps, speakingOrder })
    );
  } catch (error) {
    console.warn('Could not save the game', error);
  }
};

/** The game to go back to, or null when there is none worth resuming. */
export const loadGame = (): SavedGame | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    const isUsable =
      saved?.format === FORMAT &&
      Date.now() - saved.savedAt < MAX_AGE_MS &&
      PHASES.includes(saved.gameState?.phase) &&
      saved.gameState.players?.length >= 3 &&
      saved.modals &&
      saved.speakingOrder;
    if (!isUsable) return null;
    return { gameState: saved.gameState, modals: saved.modals, speakingOrder: saved.speakingOrder };
  } catch {
    return null;
  }
};

export const clearSavedGame = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing can have been saved either.
  }
};
