import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';
import { Screen, type GameActions } from './Screen';

interface SecretWordScreenProps extends GameActions {
  player: Player;
  onDone: () => void;
}

const isRevealKey = (key: string) => key === ' ' || key === 'Enter';

/** Shrinks only for words too long for one line, down to a readable minimum. */
const wordSize = (text: string) => {
  const longest = Math.max(...text.split(/\s+/).map(part => part.length));
  return Math.max(28, Math.min(56, Math.floor(470 / longest)));
};

/**
 * Keeps the word hidden unless the player is actively looking at it. The phone
 * is shared, so everyone nearby can see the screen when this opens.
 *
 * Every role gets the same layout, hidden and revealed. Mr. White has the same
 * two lines at the same size, so a glance across the table gives nothing away.
 */
export const SecretWordScreen: React.FC<SecretWordScreenProps> = ({ player, onDone, ...actions }) => {
  const [isHeld, setIsHeld] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [hasSeen, setHasSeen] = useState(false);
  const isVisible = isHeld || isPinned;

  // Both hints must fit on one line; a second line would single out Mr. White.
  const isMrWhite = player.role === 'mrwhite';
  const text = isMrWhite ? 'Mr. White' : player.word;
  const hint = isMrWhite ? 'Tanpa kata. Pura-pura saja!' : 'Ini katamu. Jangan ketahuan!';

  const hide = () => {
    setIsHeld(false);
    setIsPinned(false);
  };

  const hold = () => {
    setIsHeld(true);
    setHasSeen(true);
  };

  const togglePinned = () => {
    setIsPinned(!isPinned);
    setHasSeen(true);
  };

  // The whole table hears this, so it must never depend on the role.
  useEffect(() => {
    if (isVisible) playSound('peek');
  }, [isVisible]);

  // Switching apps mid-hold never delivers the release event.
  useEffect(() => {
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  return (
    <Screen
      tone="butter"
      title={`${player.name}, ini kata rahasiamu`}
      subtitle="Pastikan tidak ada yang mengintip."
      onHelp={() => {
        hide();
        actions.onHelp();
      }}
      onLeave={() => {
        hide();
        actions.onLeave();
      }}
      footer={
        <Button disabled={!hasSeen} onClick={onDone}>
          Sudah, sembunyikan
        </Button>
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        {/* The outer button stays still while the card inside it moves. If the
            button itself moved, pressing near its edge would slide it out from
            under the pointer and flicker.
            A long press would otherwise select text or open the browser menu. */}
        <button
          type="button"
          className="w-full touch-none select-none rounded-2xl [-webkit-touch-callout:none]"
          onContextMenu={e => e.preventDefault()}
          onPointerDown={hold}
          onPointerUp={() => setIsHeld(false)}
          onPointerCancel={() => setIsHeld(false)}
          onPointerLeave={() => setIsHeld(false)}
          onKeyDown={e => {
            if (!isRevealKey(e.key)) return;
            e.preventDefault();
            // A key still held from submitting the name arrives as a repeat.
            if (!e.repeat) hold();
          }}
          onKeyUp={e => isRevealKey(e.key) && setIsHeld(false)}
          onBlur={() => setIsHeld(false)}
        >
          <span
            aria-live="polite"
            className={cn(
              'flex h-[min(20rem,34dvh)] min-h-52 flex-col items-center justify-center gap-4 rounded-2xl border-3 border-ink bg-paper p-4 transition-[transform,box-shadow] duration-75',
              isVisible ? 'translate-x-1 translate-y-1' : 'shadow-hard'
            )}
          >
            {isVisible ? (
              <>
                <span
                  className="word-pop max-w-full break-words font-display font-extrabold leading-tight tracking-tight"
                  style={{ fontSize: wordSize(text) }}
                >
                  {text}
                </span>
                <span className="whitespace-nowrap text-base font-medium text-ink-muted">{hint}</span>
              </>
            ) : (
              <>
                {/* The word is gone at once; only the hands are animated. */}
                <Mascot
                  playerId={player.id}
                  mood="covering"
                  action={hasSeen ? 'cover' : undefined}
                  className="h-[min(11rem,20dvh)] w-[min(11rem,20dvh)]"
                />
                <span className="font-display text-2xl font-extrabold">Tahan untuk melihat</span>
              </>
            )}
          </span>
        </button>

        {/* For anyone who cannot press and hold, including screen reader users. */}
        <Button variant="link" onClick={togglePinned}>
          {isPinned ? 'Sembunyikan kata' : 'Ketuk untuk melihat saja'}
        </Button>
      </div>
    </Screen>
  );
};
