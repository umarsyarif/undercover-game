import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Player } from '../types/gameTypes';
import { Mascot } from './Mascot';

/** Three columns once two would need scrolling on a phone. */
export const CardGrid: React.FC<{ count: number; children: React.ReactNode }> = ({ count, children }) => (
  <div
    className={cn(
      'grid gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-5',
      count <= 6 ? 'grid-cols-2' : 'grid-cols-3'
    )}
  >
    {children}
  </div>
);

const base =
  'relative flex min-h-[7rem] w-full min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border-3 border-ink px-1 py-2 text-center';
const tappable =
  'shadow-hard transition-[transform,box-shadow] duration-75 active:translate-x-1 active:translate-y-1 active:shadow-none';

interface PlayerCardProps {
  player: Player;
  /** Leave out for a card that cannot be tapped. */
  onSelect?: () => void;
  isSelected?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player, onSelect, isSelected = false }) => {
  const content = (
    <>
      <Mascot
        playerId={player.id}
        mood={player.isEliminated ? 'out' : 'neutral'}
        action={isSelected ? 'nervous' : undefined}
        className="h-12 w-12"
      />
      <span className="line-clamp-2 max-w-full break-words text-[15px] font-bold leading-tight">{player.name}</span>
      {player.isEliminated && <span className="text-sm font-bold leading-none text-ink-muted">Keluar</span>}
    </>
  );

  if (!onSelect) return <div className={cn(base, 'bg-stone')}>{content}</div>;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(base, tappable, 'bg-paper', isSelected && 'ring-2 ring-ink')}
    >
      {isSelected && (
        <span className="absolute right-1.5 top-1.5 rounded-full bg-ink p-1 text-white">
          <Check aria-hidden className="h-4 w-4" strokeWidth={4} />
        </span>
      )}
      {content}
    </button>
  );
};

interface FaceDownCardProps {
  number: number;
  /** Whose mascot is on the other side once it flips. */
  playerId: number;
  isFlipped: boolean;
  /** Milliseconds before it is dealt in. Leave out when already on the table. */
  dealDelay?: number;
  onSelect: () => void;
  disabled?: boolean;
}

/** A card nobody has taken yet. */
export const FaceDownCard: React.FC<FaceDownCardProps> = ({
  number,
  playerId,
  isFlipped,
  dealDelay,
  onSelect,
  disabled,
}) => (
  <button
    type="button"
    aria-label={`Kartu ${number}`}
    disabled={disabled}
    onClick={onSelect}
    className={cn(
      'group w-full min-w-0 rounded-2xl [perspective:600px]',
      dealDelay !== undefined && 'card-deal'
    )}
    style={{ '--deal-delay': `${dealDelay ?? 0}ms` } as React.CSSProperties}
  >
    <span className={cn('card-flip', isFlipped && 'is-flipped')}>
      <span
        className={cn(
          base,
          'bg-paper shadow-hard transition-[transform,box-shadow] duration-75 group-active:translate-x-1 group-active:translate-y-1 group-active:shadow-none group-disabled:bg-stone group-disabled:shadow-none'
        )}
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-14 w-14 stroke-ink stroke-[3px]" strokeLinejoin="round">
          <rect x="2" y="2" width="44" height="44" rx="10" className="fill-butter" />
          <circle cx="24" cy="24" r="13" className="fill-paper" />
          <path d="M24 17L31 24L24 31L17 24Z" className="fill-ink" />
        </svg>
      </span>
      <span className={cn(base, 'bg-paper')}>
        <Mascot playerId={playerId} mood="happy" className="h-14 w-14" />
      </span>
    </span>
  </button>
);
