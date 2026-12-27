import type { Player, PlayerRole, GameState } from '../types/gameTypes';

/** Who speaks first this round and last round, and which way the circle goes. */
export interface SpeakingOrder {
  startPlayerId: number | null;
  previousStartPlayerId: number | null;
  isForward: boolean;
}

export class GameLogic {
  // Who speaks first this round, and which way round the circle goes. Kept
  // here so that the description and voting screens agree.
  private static startPlayerId: number | null = null;
  private static previousStartPlayerId: number | null = null;
  private static isForward: boolean = true;

  /** For saving with the game: a reopened game must keep its order. */
  static getSpeakingOrder(): SpeakingOrder {
    return {
      startPlayerId: this.startPlayerId,
      previousStartPlayerId: this.previousStartPlayerId,
      isForward: this.isForward,
    };
  }

  static restoreSpeakingOrder(order: SpeakingOrder): void {
    this.startPlayerId = order.startPlayerId;
    this.previousStartPlayerId = order.previousStartPlayerId;
    this.isForward = order.isForward;
  }

  /** Call when starting a new game. */
  static resetRandomStart(): void {
    this.startPlayerId = null;
    this.previousStartPlayerId = null;
    this.isForward = Math.random() < 0.5;
  }

  /** Call when a new round starts, so that somebody else speaks first. */
  static startNewRound(): void {
    this.previousStartPlayerId = this.startPlayerId;
    this.startPlayerId = null;
  }

  /**
   * Never Mr. White, who would have nothing to go on, and not the same player
   * twice in a row while there is anyone else.
   */
  private static pickStartPlayer(players: Player[]): number {
    const active = this.getActivePlayers(players);
    const eligible = active.filter(p => p.role !== 'mrwhite');
    const fresh = eligible.filter(p => p.id !== this.previousStartPlayerId);
    const pool = [fresh, eligible, active, players].find(group => group.length > 0)!;
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  // Generate player order for the game
  static generatePlayerOrder(totalPlayers: number): number[] {
    const order = Array.from({ length: totalPlayers }, (_, i) => i + 1);
    
    // Fisher-Yates shuffle algorithm
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    
    return order;
  }

  // Generate players with roles and words
  static generatePlayers(
    totalPlayers: number,
    undercover: number,
    mrWhite: number,
    gameWords: { civilian: string; undercover: string }
  ): Player[] {
    const players: Player[] = [];
    const roles: PlayerRole[] = [];

    // Create role array
    for (let i = 0; i < undercover; i++) {
      roles.push('undercover');
    }
    for (let i = 0; i < mrWhite; i++) {
      roles.push('mrwhite');
    }
    const civilians = totalPlayers - undercover - mrWhite;
    for (let i = 0; i < civilians; i++) {
      roles.push('civilian');
    }
    // Shuffle roles
    for (let i = roles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [roles[i], roles[j]] = [roles[j], roles[i]];
    }

    // Create players
    for (let i = 0; i < totalPlayers; i++) {
      const role = roles[i];
      const word = role === 'civilian' ? gameWords.civilian :
                   role === 'undercover' ? gameWords.undercover : '';

      players.push({
        id: i + 1,
        name: '',
        role,
        word,
        cardIndex: -1,
        hasRevealed: false,
        isEliminated: false
      });
    }

    return players;
  }

  // Check win conditions. This is the single source of truth — useGameState
  // delegates to it, and the tests exercise the same code the game runs.
  static checkWinConditions(players: Player[]): 'civilian' | 'undercover' | 'mrwhite' | null {
    const active = players.filter(p => !p.isEliminated);
    const civilians = active.filter(p => p.role === 'civilian');
    const undercovers = active.filter(p => p.role === 'undercover');
    const mrWhites = active.filter(p => p.role === 'mrwhite');

    // Mr. White outlasts everyone.
    if (active.length === 1 && mrWhites.length === 1) {
      return 'mrwhite';
    }

    // Every infiltrator is gone.
    if (undercovers.length === 0 && mrWhites.length === 0) {
      return 'civilian';
    }

    // Only one civilian is left, so the infiltrators can no longer be outvoted.
    // Undercover takes the win when present; otherwise it is Mr. White's.
    if (civilians.length === 1) {
      return undercovers.length > 0 ? 'undercover' : 'mrwhite';
    }

    return null;
  }

  /** Whether Mr. White named the civilian word, ignoring case and outer spaces. */
  static isCorrectGuess(gameState: Pick<GameState, 'mrWhiteGuess' | 'gameWords'>): boolean {
    const normalize = (word: string) => word.toLowerCase().trim();
    return normalize(gameState.mrWhiteGuess) === normalize(gameState.gameWords.civilian);
  }

  /** The players to celebrate: the winning role's survivors, or whoever guessed right. */
  static getWinners(gameState: GameState): Player[] {
    if (gameState.winner === 'mrwhite' && gameState.eliminatedPlayer && this.isCorrectGuess(gameState)) {
      return [gameState.eliminatedPlayer];
    }
    return this.getActivePlayers(gameState.players).filter(p => p.role === gameState.winner);
  }

  // Get current player
  static getCurrentPlayer(gameState: GameState): Player | null {
    if (gameState.currentPlayerIndex >= 0 && gameState.currentPlayerIndex < gameState.players.length) {
      return gameState.players[gameState.currentPlayerIndex];
    }
    return null;
  }

  // Get player by card index
  static getPlayerByCardIndex(players: Player[], cardIndex: number): Player | null {
    return players.find(p => p.cardIndex === cardIndex) || null;
  }

  // Check if card is available
  static isCardAvailable(players: Player[], cardIndex: number): boolean {
    return !players.some(p => p.cardIndex === cardIndex);
  }

  // Get ordered players for display
  static getOrderedPlayers(players: Player[]): Player[] {
    return [...players].sort((a, b) => {
      if (a.cardIndex === -1 && b.cardIndex === -1) return a.id - b.id;
      if (a.cardIndex === -1) return 1;
      if (b.cardIndex === -1) return -1;
      return a.cardIndex - b.cardIndex;
    });
  }

  /**
   * The seating circle, entered at this round's first speaker.
   *
   * The circle itself must never be rearranged. Moving Mr. White within it
   * would give them away to anyone who remembers the previous round.
   */
  static getDescriptionPhaseOrder(players: Player[]): Player[] {
    if (!players || players.length === 0) return [];

    if (!this.getActivePlayers(players).some(p => p.id === this.startPlayerId)) {
      this.startPlayerId = this.pickStartPlayer(players);
    }

    const circle = [...players].sort((a, b) => (this.isForward ? a.id - b.id : b.id - a.id));
    const start = circle.findIndex(p => p.id === this.startPlayerId);
    return [...circle.slice(start), ...circle.slice(0, start)];
  }

  // Get ordered players for voting phase (same order as description, but eliminated players at the end)
  static getVotingPhaseOrder(players: Player[]): Player[] {
    if (!players || players.length === 0) return [];
    
    // Get the description phase order first
    const descriptionOrder = this.getDescriptionPhaseOrder(players);
    
    // Split into active and eliminated players while maintaining the description order
    const activePlayers = descriptionOrder.filter(p => !p.isEliminated);
    const eliminatedPlayers = descriptionOrder.filter(p => p.isEliminated);
    
    // Return active players first, then eliminated players
    return [...activePlayers, ...eliminatedPlayers];
  }

  // Get active (non-eliminated) players
  static getActivePlayers(players: Player[]): Player[] {
    return players.filter(p => !p.isEliminated);
  }

  // Get remaining role counts
  static getRemainingCounts(players: Player[]): {
    civilians: number;
    undercover: number;
    mrWhite: number;
  } {
    const activePlayers = this.getActivePlayers(players);
    
    return {
      civilians: activePlayers.filter(p => p.role === 'civilian').length,
      undercover: activePlayers.filter(p => p.role === 'undercover').length,
      mrWhite: activePlayers.filter(p => p.role === 'mrwhite').length
    };
  }

  // Validate game configuration
  static validateGameConfig(totalPlayers: number, undercover: number, mrWhite: number): {
    isValid: boolean;
    reason?: string;
  } {
    const civilians = totalPlayers - undercover - mrWhite;
    
    if (totalPlayers < 3) {
      return { isValid: false, reason: 'At least 3 players are required' };
    }
    
    if (civilians < 2) {
      return { isValid: false, reason: 'At least 2 civilians are required' };
    }
    
    if (undercover + mrWhite === 0) {
      return { isValid: false, reason: 'At least one undercover agent or Mr. White is required' };
    }
    
    if (civilians <= undercover + mrWhite) {
      return { isValid: false, reason: 'Civilians must outnumber undercover agents and Mr. White combined' };
    }
    
    return { isValid: true };
  }

  // Get game status summary
  static getGameStatus(gameState: GameState): {
    phase: string;
    round: number;
    currentPlayer: string;
    remainingCounts: ReturnType<typeof GameLogic.getRemainingCounts>;
  } {
    const currentPlayer = this.getCurrentPlayer(gameState);
    const remainingCounts = this.getRemainingCounts(gameState.players);
    
    return {
      phase: gameState.phase,
      round: gameState.round,
      currentPlayer: currentPlayer?.name || 'Unknown',
      remainingCounts
    };
  }
}
