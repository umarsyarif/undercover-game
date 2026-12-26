import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { Screen } from './Screen';

interface NameScreenProps {
  player: Player;
  takenNames: string[];
  onSubmit: (name: string) => void;
  onBack: () => void;
  onHelp: () => void;
}

const normalize = (name: string) => name.trim().toLowerCase();

export const NameScreen: React.FC<NameScreenProps> = ({ player, takenNames, onSubmit, onBack, onHelp }) => {
  const [name, setName] = useState('');
  const isTaken = takenNames.some(taken => normalize(taken) === normalize(name));

  return (
    <Screen
      tone="butter"
      onBack={onBack}
      onHelp={onHelp}
      eyebrow={`Pemain ${player.id}`}
      title={
        <span className="flex items-center gap-4">
          {/* Nods at each letter: the key restarts the animation. */}
          <Mascot
            key={name}
            playerId={player.id}
            action={isTaken ? 'shake' : name ? 'nod' : undefined}
            isAlive
            className="h-14 w-14"
          />
          <label htmlFor="player-name">Siapa namamu?</label>
        </span>
      }
    >
      {/* The button sits under the input, not in the footer, where the on-screen
          keyboard would hide it. */}
      <form
        className="flex flex-col gap-4"
        onSubmit={e => {
          e.preventDefault();
          if (name.trim() && !isTaken) onSubmit(name);
        }}
      >
        <div>
          <Input
            id="player-name"
            autoFocus
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="go"
            maxLength={20}
            placeholder="Tulis namamu"
            value={name}
            onChange={e => setName(e.target.value)}
            aria-invalid={isTaken}
            aria-describedby="player-name-error"
          />
          <p id="player-name-error" role="alert" className="mt-2 font-bold text-danger empty:hidden">
            {isTaken && 'Nama ini sudah dipakai. Coba yang lain.'}
          </p>
        </div>
        <Button type="submit" disabled={!name.trim() || isTaken}>
          Lihat kata
        </Button>
      </form>
    </Screen>
  );
};
