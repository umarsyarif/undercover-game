 # Card Ordering Implementation

## Overview

This document describes the implementation of the new card ordering logic for the description and voting phases in the Undercover game.

## Requirements

### Description Phase
- Players are ordered by `id`, the order in which the phone was passed around
- Order should be either ascending or descending, starting from a random player
- The direction stays the same for the whole game; the first speaker changes every round
- Mr. White can never be the first player in the order
- Nobody starts two rounds in a row while another player could start
- Apart from who starts, the circle never changes. Moving Mr. White within it would
  give them away to anyone who remembers the previous round
- Examples:
  - `2,3,4,5,1` (ascending from player 2)
  - `4,3,2,1,5` (descending from player 4)
  - `5,1,2,3,4` (ascending from player 5)

### Voting Phase
- Same order as description phase
- Eliminated players are pushed to the end of the grid
- Examples:
  - `2,3,5,1,4(eliminated)` (player 4 eliminated)
  - `3,1,5,4(eliminated),2(eliminated)` (players 4 and 2 eliminated)
  - `5,4,1(eliminated),2(eliminated),3(eliminated)` (players 1, 2, 3 eliminated)

## Implementation

The logic is in the `GameLogic` class (`src/services/gameLogic.ts`):

- `resetRandomStart()`: call when a new game starts. Picks the direction.
- `startNewRound()`: call when a new round starts, so that somebody else speaks first.
- `getDescriptionPhaseOrder(players)`: the circle, entered at this round's first speaker.
- `getVotingPhaseOrder(players)`: the same order, with eliminated players at the end.

### Updated Components

#### App.tsx
- Description phase now uses `getDescriptionPhaseOrder()` instead of `getOrderedPlayers()`
- Voting phase now uses `getVotingPhaseOrder()` instead of manual filtering

## How It Works

### Description Phase Ordering
1. When a game starts, the direction (forward or backward) is picked at random
2. When a round starts, a random active player is picked to speak first: not Mr. White, and
   not the previous first speaker unless nobody else can start
3. Players are sorted by `id` in the chosen direction, starting from that player

### Voting Phase Ordering
1. Uses the same order as the description phase
2. Active (non-eliminated) players are placed first
3. Eliminated players are placed at the end
4. This maintains the visual consistency with the description phase while clearly showing eliminated players

## Benefits

1. **Consistency**: The voting phase maintains the same visual order as the description phase
2. **Clarity**: Eliminated players are clearly separated at the end
3. **Fairness**: The hardest spot, speaking first, is shared between players
4. **Secrecy**: The order never points at Mr. White from one round to the next
5. **Strategy**: Mr. White is never first, preventing them from having the disadvantage of describing first

## Testing

The implementation has been tested to ensure:
- Description phase orders players with a random starting point
- Mr. White is never first in the order
- A new round changes the first speaker but not the circle
- Voting phase maintains description order with eliminated players at the end
- Edge cases (unselected cards, all players eliminated) are handled correctly

## Migration

The old `getSortedPlayersForVoting` method has been deprecated and now uses the new `getVotingPhaseOrder` method internally to maintain backward compatibility.
