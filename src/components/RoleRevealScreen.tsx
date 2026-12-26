import React from 'react';
import { Button } from '@/components/ui/button';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { ROLE_NAME, RoleBadge } from './RoleBadge';
import { Panel, Screen } from './Screen';

interface RoleRevealScreenProps {
  player: Player;
  round: number;
  /** Whether this elimination decided the game. */
  isGameOver: boolean;
  onContinue: () => void;
  onHelp: () => void;
}

export const RoleRevealScreen: React.FC<RoleRevealScreenProps> = ({
  player,
  round,
  isGameOver,
  onContinue,
  onHelp,
}) => {
  const nextStep =
    player.role === 'mrwhite'
      ? 'Kesempatan terakhir'
      : isGameOver
        ? 'Lihat hasil'
        : `Lanjut ke ronde ${round + 1}`;

  return (
    <Screen
      tone="peach"
      onHelp={onHelp}
      title="Hasil voting"
      footer={<Button onClick={onContinue}>{nextStep}</Button>}
    >
      <Panel className="my-auto flex flex-col items-center gap-6 py-10 text-center">
        <Mascot playerId={player.id} mood="out" className="h-36 w-36" />
        <RoleBadge role={player.role} size="lg" className="-rotate-6 animate-stamp" />
        <p className="max-w-full text-balance break-words font-display text-4xl font-extrabold leading-tight tracking-tight">
          {player.name} adalah {ROLE_NAME[player.role]}
        </p>
      </Panel>
    </Screen>
  );
};
