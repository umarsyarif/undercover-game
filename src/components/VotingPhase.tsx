import React from 'react';
import { Button } from '@/components/ui/button';
import type { Player } from '../types/gameTypes';
import { CardGrid, PlayerCard } from './PlayerCard';
import { Chip, Screen } from './Screen';

interface VotingPhaseProps {
  sortedPlayers: Player[];
  selectedPlayer?: Player;
  round: number;
  onBack: () => void;
  onHelp: () => void;
  onPlayerSelect: (playerId: number) => void;
  onEliminate: () => void;
}

export const VotingPhase: React.FC<VotingPhaseProps> = ({
  sortedPlayers,
  selectedPlayer,
  round,
  onBack,
  onHelp,
  onPlayerSelect,
  onEliminate,
}) => (
  <Screen
    wide
    tone="peach"
    onBack={onBack}
    onHelp={onHelp}
    eyebrow={<Chip>Ronde {round}</Chip>}
    title="Siapa yang mencurigakan?"
    subtitle="Hitungan ketiga, tunjuk bersamaan!"
    footer={
      <Button onClick={onEliminate} disabled={!selectedPlayer}>
        {selectedPlayer ? `Keluarkan ${selectedPlayer.name}` : 'Pilih satu pemain'}
      </Button>
    }
  >
    <CardGrid count={sortedPlayers.length}>
      {sortedPlayers.map(player => (
        <PlayerCard
          key={player.id}
          player={player}
          isSelected={player === selectedPlayer}
          onSelect={player.isEliminated ? undefined : () => onPlayerSelect(player.id)}
        />
      ))}
    </CardGrid>
  </Screen>
);
