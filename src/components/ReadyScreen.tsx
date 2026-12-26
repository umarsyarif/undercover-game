import React from 'react';
import { Button } from '@/components/ui/button';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { Panel, Screen, type GameActions } from './Screen';

interface ReadyScreenProps extends GameActions {
  players: Player[];
  onStart: () => void;
}

export const ReadyScreen: React.FC<ReadyScreenProps> = ({ players, onStart, ...actions }) => (
  <Screen
    {...actions}
    tone="butter"
    title="Semua sudah dapat kata!"
    subtitle="Taruh HP di tengah, lalu mulai."
    footer={<Button onClick={onStart}>Mulai deskripsi</Button>}
  >
    <Panel className="my-auto px-3">
      <ul className="grid grid-cols-3 gap-x-2 gap-y-5">
        {players.map((player, index) => (
          <li key={player.id} className="flex min-w-0 flex-col items-center gap-2 text-center">
            <Mascot
              playerId={player.id}
              mood="happy"
              action="jump"
              // Everyone has jumped within a second, however many they are.
              delay={index * Math.min(80, 500 / players.length)}
              className="h-14 w-14"
            />
            <span className="line-clamp-2 max-w-full break-words text-base font-bold leading-tight">{player.name}</span>
          </li>
        ))}
      </ul>
    </Panel>
  </Screen>
);
