import React from 'react';
import { Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useIsStored } from '@/lib/offline';
import { RoleBadge } from './RoleBadge';
import { Panel, Screen } from './Screen';
import { SoundToggle } from './SoundToggle';
import { Stepper } from './Stepper';
import { version } from '../../package.json';

const MIN_PLAYERS = 3;
const MAX_PLAYERS = 20;

interface PlayerSetupProps {
  totalPlayers: number;
  civilians: number;
  undercover: number;
  mrWhite: number;
  onTotalPlayersChange: (value: number[]) => void;
  onUndercoverChange: (increment: boolean) => void;
  onMrWhiteChange: (increment: boolean) => void;
  canIncreaseUndercover: boolean;
  canDecreaseUndercover: boolean;
  canIncreaseMrWhite: boolean;
  canDecreaseMrWhite: boolean;
  canStart: boolean;
  onStart: () => void;
  availableWords: number;
  onManageWords: () => void;
  onHelp: () => void;
}

export const PlayerSetup: React.FC<PlayerSetupProps> = ({
  totalPlayers,
  civilians,
  undercover,
  mrWhite,
  onTotalPlayersChange,
  onUndercoverChange,
  onMrWhiteChange,
  canIncreaseUndercover,
  canDecreaseUndercover,
  canIncreaseMrWhite,
  canDecreaseMrWhite,
  canStart,
  onStart,
  availableWords,
  onManageWords,
  onHelp,
}) => {
  const isStored = useIsStored();
  const problem = canStart
    ? null
    : undercover + mrWhite === 0
      ? 'Butuh minimal 1 Undercover atau Mr. White.'
      : 'Civilian harus lebih banyak dari Undercover dan Mr. White.';

  return (
    <Screen
      tone="lavender"
      title={
        // Sized by screen width, so the name stays whole on the smallest phones.
        <span className="flex items-center gap-3 text-[min(2.25rem,9vw)]">
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            className="-my-1 aspect-square w-[min(4rem,15vw)] rounded-xl border-3 border-ink"
          />
          Undercover
        </span>
      }
      onHelp={onHelp}
      footer={
        <Button onClick={onStart} disabled={!canStart}>
          Mulai
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <Panel className="px-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex-1 basis-0 font-display text-2xl font-extrabold leading-tight">Jumlah pemain</h2>
            <Stepper
              large
              label="pemain"
              value={totalPlayers}
              canDecrease={totalPlayers > MIN_PLAYERS}
              canIncrease={totalPlayers < MAX_PLAYERS}
              onDecrease={() => onTotalPlayersChange([totalPlayers - 1])}
              onIncrease={() => onTotalPlayersChange([totalPlayers + 1])}
            />
          </div>
          <Slider
            aria-label="Jumlah pemain"
            className="mt-3"
            value={[totalPlayers]}
            onValueChange={onTotalPlayersChange}
            min={MIN_PLAYERS}
            max={MAX_PLAYERS}
            step={1}
          />
          <div aria-hidden className="flex justify-between text-sm font-bold text-ink-muted">
            <span>{MIN_PLAYERS}</span>
            <span>{MAX_PLAYERS}</span>
          </div>
        </Panel>

        <Panel className="flex flex-col gap-4 px-4">
          <h2 className="font-display text-2xl font-extrabold leading-tight">Peran</h2>
          <div className="flex min-h-12 items-center justify-between gap-3">
            <RoleBadge role="civilian" />
            {/* Lines up with the numbers in the steppers below. */}
            <span className="mr-[52px] w-10 text-center font-display text-2xl font-extrabold">{civilians}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <RoleBadge role="undercover" />
            <Stepper
              label="Undercover"
              value={undercover}
              canDecrease={canDecreaseUndercover}
              canIncrease={canIncreaseUndercover}
              onDecrease={() => onUndercoverChange(false)}
              onIncrease={() => onUndercoverChange(true)}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <RoleBadge role="mrwhite" />
            <Stepper
              label="Mr. White"
              value={mrWhite}
              canDecrease={canDecreaseMrWhite}
              canIncrease={canIncreaseMrWhite}
              onDecrease={() => onMrWhiteChange(false)}
              onIncrease={() => onMrWhiteChange(true)}
            />
          </div>
          {problem && (
            <p role="alert" className="font-bold text-danger">
              {problem}
            </p>
          )}
        </Panel>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={onManageWords} className="rounded-full">
            <Layers aria-hidden className="h-5 w-5" />
            {availableWords} kata tersedia
          </Button>
          <SoundToggle />
        </div>

        <p className="mt-auto text-center text-sm font-medium text-ink-muted">
          v{version}
          {isStored && ' · Siap dipakai offline'}
        </p>
      </div>
    </Screen>
  );
};
