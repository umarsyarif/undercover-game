import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { playSound } from '@/lib/sound';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { Screen, type GameActions } from './Screen';

interface PassPhoneScreenProps extends GameActions {
  player: Player;
  onReady: () => void;
}

export const PassPhoneScreen: React.FC<PassPhoneScreenProps> = ({ player, onReady, ...actions }) => {
  useEffect(() => void playSound('pass'), []);

  return (
    <Screen
      {...actions}
      filled
      tone="butter"
      title={`Oper HP ke ${player.name || `pemain ${player.id}`}`}
      subtitle="Jangan tekan tombol sebelum HP berpindah tangan."
      footer={<Button onClick={onReady}>{player.name ? `Saya ${player.name}` : 'Saya siap'}</Button>}
    >
      <div className="flex flex-1 items-center justify-center">
        <Mascot playerId={player.id} mood="waving" action="arrive" isAlive className="h-44 w-44" />
      </div>
    </Screen>
  );
};
