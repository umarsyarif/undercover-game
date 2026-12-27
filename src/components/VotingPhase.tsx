import React, { useLayoutEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { playSound } from '@/lib/sound';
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
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const selectedId = selectedPlayer?.id;

  // Everyone looks at the suspect. Measured, because the number of columns
  // depends on the screen.
  useLayoutEffect(() => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('button');
    const suspect = gridRef.current?.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
    if (!cards || !suspect) return;

    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = suspect.left - rect.left;
      const y = suspect.top - rect.top;
      const distance = Math.hypot(x, y) || 1;
      card.style.setProperty('--look-x', `${(x / distance) * 7}px`);
      card.style.setProperty('--look-y', `${(y / distance) * 7}px`);
    });
  }, [selectedId]);

  const point = (playerId: number) => {
    playSound('pick');
    onPlayerSelect(playerId);
  };

  return (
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
      <div ref={gridRef}>
        <CardGrid count={sortedPlayers.length}>
          {sortedPlayers.map(player => (
            <PlayerCard
              key={player.id}
              player={player}
              isSelected={player === selectedPlayer}
              onSelect={player.isEliminated ? undefined : () => point(player.id)}
            />
          ))}
        </CardGrid>
      </div>
    </Screen>
  );
};
