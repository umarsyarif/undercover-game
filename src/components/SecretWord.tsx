import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

interface SecretWordProps {
  /** What the player sees while revealing. */
  text: string;
  onDone: () => void;
}

const isRevealKey = (key: string) => key === ' ' || key === 'Enter';

/**
 * Keeps the word hidden unless the player is actively looking at it. The phone
 * is shared, so everyone nearby can see the screen when this opens.
 *
 * It looks the same for every role until revealed; anything role-specific here
 * would give Mr. White away across the table.
 */
export const SecretWord: React.FC<SecretWordProps> = ({ text, onDone }) => {
  const [isHeld, setIsHeld] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [hasSeen, setHasSeen] = useState(false);
  const isVisible = isHeld || isPinned;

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
    <div className="space-y-4">
      {/* A long press would otherwise select the text or open the browser menu. */}
      <button
        type="button"
        className="w-full h-36 px-4 rounded-lg bg-gray-100 text-gray-900 flex flex-col items-center justify-center gap-2 select-none touch-none [-webkit-touch-callout:none]"
        onContextMenu={e => e.preventDefault()}
        onPointerDown={hold}
        onPointerUp={() => setIsHeld(false)}
        onPointerCancel={() => setIsHeld(false)}
        onPointerLeave={() => setIsHeld(false)}
        onKeyDown={e => {
          if (!isRevealKey(e.key)) return;
          e.preventDefault();
          // Submitting the name with Enter moves focus here, so a key still
          // held from that field arrives as a repeat. It must not reveal.
          if (!e.repeat) hold();
        }}
        onKeyUp={e => isRevealKey(e.key) && setIsHeld(false)}
        onBlur={() => setIsHeld(false)}
      >
        <span aria-live="polite" className="text-2xl font-bold break-words max-w-full">
          {isVisible ? text : 'Tahan untuk melihat'}
        </span>
        <span className="text-sm text-gray-600">
          {isHeld ? 'Lepas untuk menyembunyikan' : 'Pastikan tidak ada yang mengintip'}
        </span>
      </button>

      {/* For anyone who cannot press and hold, including screen reader users. */}
      <Button variant="outline" onClick={togglePinned} className="w-full text-gray-900">
        {isPinned ? 'Sembunyikan kata' : 'Ketuk untuk melihat saja'}
      </Button>

      <Button
        disabled={!hasSeen}
        onClick={() => {
          hide();
          onDone();
        }}
        className="w-full bg-green-700 hover:bg-green-800 text-white"
      >
        Sudah, sembunyikan
      </Button>
    </div>
  );
};
