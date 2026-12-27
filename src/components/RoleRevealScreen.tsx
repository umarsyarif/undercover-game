import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { prefersReducedMotion } from '@/lib/motion';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { ROLE_NAME, RoleBadge } from './RoleBadge';
import { Panel, Screen } from './Screen';

const SUSPENSE_MS = 900;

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
  const [isRevealed, setIsRevealed] = useState(prefersReducedMotion);
  useEffect(() => {
    const timer = setTimeout(() => setIsRevealed(true), SUSPENSE_MS);
    return () => clearTimeout(timer);
  }, []);

  // The drums stop as soon as somebody taps to skip.
  useEffect(() => {
    if (!isRevealed) return playSound('drumroll');
    playSound(player.role === 'civilian' ? 'innocent' : 'caught');
  }, [isRevealed, player.role]);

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
      footer={
        // The next step gives the role away, so it stays blank until then.
        <Button onClick={onContinue} disabled={!isRevealed}>
          {isRevealed ? nextStep : 'Dia adalah…'}
        </Button>
      }
    >
      {/* Tapping skips the suspense. */}
      <div className={cn('my-auto', isRevealed && 'panel-thud')} onClick={() => setIsRevealed(true)}>
        <Panel className="flex flex-col items-center gap-6 py-10 text-center">
          <Mascot
            playerId={player.id}
            mood={isRevealed ? 'out' : 'neutral'}
            action={isRevealed ? 'knockout' : 'tremble'}
            className="h-36 w-36"
          />
          <RoleBadge
            role={player.role}
            size="lg"
            className={isRevealed ? '-rotate-6 animate-stamp' : 'invisible'}
          />
          <p
            aria-live="polite"
            className={cn(!isRevealed && 'invisible', 'max-w-full text-balance break-words font-display text-4xl font-extrabold leading-tight tracking-tight')}
          >
            {player.name} adalah {ROLE_NAME[player.role]}
          </p>
        </Panel>
      </div>
    </Screen>
  );
};
