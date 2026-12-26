import React from 'react';
import { Button } from '@/components/ui/button';
import type { Player } from '../types/gameTypes';
import { CardGrid, FaceDownCard, PlayerCard } from './PlayerCard';
import { Screen, type GameActions } from './Screen';

interface CardSelectionPhaseProps extends GameActions {
  players: Player[];
  currentPlayer: Player;
  isRefreshing: boolean;
  onCardSelect: (cardIndex: number) => void;
  onRefreshWords: () => void;
}

export const CardSelectionPhase: React.FC<CardSelectionPhaseProps> = ({
  players,
  currentPlayer,
  isRefreshing,
  onCardSelect,
  onRefreshWords,
  ...actions
}) => (
  <Screen
    {...actions}
    wide
    tone="butter"
    eyebrow={`${players.indexOf(currentPlayer) + 1} dari ${players.length}`}
    title={`${currentPlayer.name || `Pemain ${currentPlayer.id}`}, pilih kartu`}
    footer={
      <Button variant="outline" onClick={onRefreshWords} disabled={isRefreshing}>
        {isRefreshing ? 'Mengganti kata…' : 'Ganti pasangan kata'}
      </Button>
    }
  >
    <CardGrid count={players.length}>
      {players.map((_, index) => {
        const owner = players.find(p => p.cardIndex === index);
        return owner ? (
          <PlayerCard key={index} player={owner} />
        ) : (
          <FaceDownCard key={index} number={index + 1} onSelect={() => onCardSelect(index)} disabled={isRefreshing} />
        );
      })}
    </CardGrid>
  </Screen>
);
