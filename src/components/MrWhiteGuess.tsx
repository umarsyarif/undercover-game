import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { playSound } from '@/lib/sound';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { Panel, Screen } from './Screen';

interface MrWhiteGuessPhaseProps {
  player: Player;
  guess: string;
  onGuessChange: (guess: string) => void;
  onSubmit: () => void;
  onHelp: () => void;
}

export const MrWhiteGuessPhase: React.FC<MrWhiteGuessPhaseProps> = ({
  player,
  guess,
  onGuessChange,
  onSubmit,
  onHelp,
}) => (
  <Screen
    tone="rose"
    onHelp={onHelp}
    title={`${player.name}, tebak kata Civilian`}
    subtitle="Tebakan benar langsung menang."
  >
    <Panel>
      <form
        className="flex flex-col gap-4"
        onSubmit={e => {
          e.preventDefault();
          if (guess.trim()) onSubmit();
        }}
      >
        <label htmlFor="mr-white-guess" className="flex items-center gap-4 font-display text-2xl font-extrabold leading-tight">
          <Mascot playerId={player.id} className="h-14 w-14" />
          Apa kata Civilian?
        </label>
        <Input
          id="mr-white-guess"
          autoFocus
          autoComplete="off"
          enterKeyHint="go"
          placeholder="Tulis tebakanmu"
          value={guess}
          onChange={e => onGuessChange(e.target.value)}
        />
        <Button type="submit" disabled={!guess.trim()}>
          Tebak
        </Button>
      </form>
    </Panel>
  </Screen>
);

/** Must not mention the civilian word: the game may still be going. */
export const WrongGuessScreen: React.FC<{ player: Player; onContinue: () => void }> = ({ player, onContinue }) => {
  useEffect(() => void playSound('wrong'), []);

  return (
    <Screen tone="rose" title="Tebakan Mr. White" footer={<Button onClick={onContinue}>Lanjut</Button>}>
      <Panel className="my-auto flex flex-col items-center gap-5 py-10 text-center">
        <Mascot playerId={player.id} mood="out" className="h-36 w-36" />
        <p className="font-display text-4xl font-extrabold leading-tight tracking-tight text-danger">Tebakan salah!</p>
        <p className="max-w-full break-words font-medium text-ink-muted">{player.name} keluar dari permainan.</p>
      </Panel>
    </Screen>
  );
};
