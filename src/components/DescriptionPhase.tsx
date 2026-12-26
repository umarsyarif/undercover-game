import React from 'react';
import { Button } from '@/components/ui/button';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { Chip, Panel, Screen, type GameActions } from './Screen';

interface DescriptionPhaseProps extends GameActions {
  orderedPlayers: Player[];
  round: number;
  remaining: { undercover: number; mrWhite: number };
  onGoToVoting: () => void;
}

export const DescriptionPhase: React.FC<DescriptionPhaseProps> = ({
  orderedPlayers,
  round,
  remaining,
  onGoToVoting,
  ...actions
}) => {
  const [first, ...others] = orderedPlayers;
  const left = [
    remaining.undercover > 0 && `${remaining.undercover} Undercover`,
    remaining.mrWhite > 0 && `${remaining.mrWhite} Mr. White`,
  ].filter(Boolean);

  return (
    <Screen
      {...actions}
      tone="sky"
      eyebrow={<Chip>Ronde {round}</Chip>}
      title="Waktunya deskripsi"
      subtitle="Beri petunjuk tanpa menyebut katamu."
      footer={<Button onClick={onGoToVoting}>Lanjut ke voting</Button>}
    >
      <p className="mb-4 font-bold">Masih ada {left.join(' dan ')}.</p>
      <ol className="flex flex-col gap-3">
        <li>
          <Panel className="flex items-center gap-5">
            <Mascot playerId={first.id} mood="talking" action="talk" isAlive className="h-20 w-20" />
            <span className="min-w-0 break-words font-display text-2xl font-extrabold leading-tight">
              {first.name} mulai duluan
            </span>
          </Panel>
        </li>
        {others.map((player, index) => (
          <li
            key={player.id}
            className="flex items-center gap-4 rounded-2xl border-3 border-ink bg-paper px-4 py-2.5"
          >
            <span className="w-7 text-center font-display text-xl font-extrabold">{index + 2}</span>
            <Mascot playerId={player.id} className="h-10 w-10 stroke-2" />
            <span className="min-w-0 break-words font-bold">{player.name}</span>
          </li>
        ))}
      </ol>
    </Screen>
  );
};
