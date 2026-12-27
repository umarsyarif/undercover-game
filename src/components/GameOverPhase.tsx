import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { GameLogic } from '../services/gameLogic';
import type { GameState, PlayerRole } from '../types/gameTypes';
import { Confetti } from './Confetti';
import { Mascot } from './Mascot';
import { ROLE_NAME, RoleBadge } from './RoleBadge';
import { Panel, Screen } from './Screen';

const MAX_HEROES = 5;

interface GameOverPhaseProps {
  gameState: GameState;
  winner: PlayerRole;
  onPlayAgain: () => void;
  onChangePlayers: () => void;
}

export const GameOverPhase: React.FC<GameOverPhaseProps> = ({ gameState, winner, onPlayAgain, onChangePlayers }) => {
  useEffect(() => void playSound('win'), []);

  const winners = GameLogic.getWinners(gameState);
  const heroes = winners.slice(0, MAX_HEROES);

  // Winners, then their eliminated teammates, then everyone else.
  const rank = (player: GameState['players'][number]) =>
    winners.some(w => w.id === player.id) ? 0 : player.role === winner ? 1 : player.isEliminated ? 3 : 2;
  const sortedPlayers = [...gameState.players].sort((a, b) => rank(a) - rank(b));

  return (
    <Screen
      tone="mint"
      title={<span className="block text-center text-5xl">{ROLE_NAME[winner]} menang!</span>}
      footer={
        <>
          <Button onClick={onPlayAgain} className="flex-col gap-0">
            Main lagi
            <span className="text-sm font-semibold">Pemain sama, kata baru</span>
          </Button>
          <Button variant="outline" onClick={onChangePlayers}>
            Ubah pemain
          </Button>
        </>
      }
    >
      <Confetti />
      <div className="flex flex-col gap-5">
        {/* On white, because a mint mascot vanishes into the mint header. */}
        <Panel className="flex flex-wrap items-center justify-center gap-3">
          {heroes.map((player, index) => (
            <Mascot
              key={player.id}
              playerId={player.id}
              mood="happy"
              action="celebrate"
              delay={index * 110}
              className={heroes.length <= 3 ? 'h-20 w-20' : 'h-12 w-12'}
            />
          ))}
          {winners.length > heroes.length && (
            <span className="font-display text-2xl font-extrabold">+{winners.length - heroes.length}</span>
          )}
        </Panel>

        {/* Side by side, unless a long word needs the full width. */}
        <dl className="flex flex-wrap gap-4">
          {(['civilian', 'undercover'] as const).map(role => (
            <Panel key={role} className="min-w-min max-w-full flex-1 basis-32 p-4">
              <dt className="text-sm font-bold text-ink-muted">{ROLE_NAME[role]}</dt>
              <dd className="break-words font-display text-2xl font-extrabold leading-tight">
                {gameState.gameWords[role]}
              </dd>
            </Panel>
          ))}
        </dl>

        <ul className="flex flex-col gap-3">
          {sortedPlayers.map(player => {
            const isWinner = rank(player) === 0;
            const isOut = player.isEliminated && !isWinner;
            return (
              <li
                key={player.id}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border-3 border-ink px-4 py-2.5',
                  isOut ? 'bg-stone' : 'bg-paper'
                )}
              >
                <Mascot playerId={player.id} mood={isWinner ? 'happy' : isOut ? 'out' : 'neutral'} className="h-10 w-10 stroke-2" />
                <span className="min-w-0 flex-1 break-words font-bold leading-tight">{player.name}</span>
                <RoleBadge role={player.role} />
              </li>
            );
          })}
        </ul>
      </div>
    </Screen>
  );
};
