import React from 'react';
import { cn } from '@/lib/utils';
import { mascotFor, type MascotColor, type MascotShape } from '@/lib/mascot';

export type MascotMood = 'neutral' | 'waving' | 'talking' | 'happy' | 'out' | 'covering';

/** Plays once on mount. Change the `key` to play it again. See animations.css. */
export type MascotAction =
  | 'arrive'
  | 'nod'
  | 'shake'
  | 'cover'
  | 'jump'
  | 'celebrate'
  | 'talk'
  | 'nervous'
  | 'tremble'
  | 'knockout';

interface MascotProps {
  playerId: number;
  mood?: MascotMood;
  action?: MascotAction;
  /** Milliseconds, to make a group move one after another. */
  delay?: number;
  /** Blinks now and then. Only for the one mascot a screen is about. */
  isAlive?: boolean;
  className?: string;
}

const FILL: Record<MascotColor, string> = {
  mint: 'fill-mint',
  lavender: 'fill-lavender',
  peach: 'fill-peach',
  rose: 'fill-rose',
  sky: 'fill-sky',
  butter: 'fill-butter',
};

const FLOWER_PATH = (() => {
  const points = Array.from({ length: 96 }, (_, i) => {
    const angle = (i / 96) * 2 * Math.PI;
    const radius = 43 + 3.5 * Math.cos(angle * 8);
    return `${(50 + radius * Math.cos(angle)).toFixed(1)} ${(50 + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
})();

const Body: React.FC<{ shape: MascotShape }> = ({ shape }) => {
  switch (shape) {
    case 'circle':
      return <circle cx="50" cy="50" r="46" />;
    case 'square':
      return <rect x="6" y="6" width="88" height="88" rx="24" />;
    case 'triangle':
      return <path d="M42 11Q50 -2 58 11L96 80Q102 94 88 94L12 94Q-2 94 4 80Z" />;
    case 'flower':
      return <path d={FLOWER_PATH} />;
  }
};

/** Three fingers, a palm and a thumb. */
const HAND_PARTS = (
  <>
    <rect x="-4.25" y="-16" width="8.5" height="20.25" rx="4.25" transform="translate(-7 -4) rotate(-16)" />
    <rect x="-4.25" y="-19" width="8.5" height="23.25" rx="4.25" transform="translate(0 -5)" />
    <rect x="-4.25" y="-16" width="8.5" height="20.25" rx="4.25" transform="translate(7 -4) rotate(16)" />
    <rect x="-11" y="-7" width="22" height="19" rx="9" />
    <rect x="-4" y="-14" width="8" height="18" rx="4" transform="translate(-6 6) rotate(-68)" />
  </>
);

/**
 * The hand on the left, thumb outwards. The other is its mirror image.
 * The parts are drawn twice, outlines first, so that only the outer edge of
 * the whole hand is visible. Half of each outline ends up hidden under the
 * fill, hence the double width.
 */
const Hand = () => (
  <>
    <g className="stroke-[6px]">{HAND_PARTS}</g>
    <g className="fill-paper" stroke="none">
      {HAND_PARTS}
    </g>
  </>
);

const CoveringHand = () => (
  <g className="mascot-hand">
    <g transform="translate(-20 3) rotate(10)">
      <Hand />
    </g>
  </g>
);

/** Drawn around 0,0 so each body can place its own face. */
const Face: React.FC<{ mood: MascotMood }> = ({ mood }) => {
  switch (mood) {
    case 'covering':
      return (
        <>
          <path d="M-9 26Q0 32 9 26" fill="none" />
          <CoveringHand />
          <g transform="scale(-1 1)">
            <CoveringHand />
          </g>
        </>
      );
    case 'out':
      return (
        <path d="M-22 -11L-12 -1M-12 -11L-22 -1M12 -11L22 -1M22 -11L12 -1M-9 15L9 15" fill="none" />
      );
    case 'happy':
      return (
        <>
          <path d="M-23 -3Q-16 -13 -9 -3M9 -3Q16 -13 23 -3" fill="none" />
          <path d="M-13 9L13 9Q10 23 0 23Q-10 23 -13 9Z" className="fill-ink" />
        </>
      );
    default:
      return (
        <>
          <g className="mascot-eyes fill-ink" stroke="none">
            <circle cx="-16" cy="-6" r="5" />
            <circle cx="16" cy="-6" r="5" />
          </g>
          {mood === 'talking' ? (
            <ellipse cx="0" cy="15" rx="6" ry="8" className="mascot-mouth fill-ink" stroke="none" />
          ) : (
            <path d="M-13 11Q0 22 13 11" fill="none" />
          )}
        </>
      );
  }
};

/** Decorative: the player's name is always shown next to it. */
export const Mascot: React.FC<MascotProps> = ({
  playerId,
  mood = 'neutral',
  action,
  delay = 0,
  isAlive = false,
  className,
}) => {
  const { shape, color } = mascotFor(playerId);
  // A triangle is narrow at eye level, so its face sits lower and smaller.
  const facePosition = shape === 'triangle' ? 'translate(50 66) scale(0.72)' : 'translate(50 50)';

  return (
    <svg
      viewBox="-3 -3 106 106"
      aria-hidden="true"
      className={cn(
        'shrink-0 overflow-visible stroke-ink stroke-[3px]',
        // Constant line weight at every size, so small and large mascots match.
        '[&_*]:[vector-effect:non-scaling-stroke]',
        action && `mascot-${action}`,
        isAlive && 'mascot-alive',
        className
      )}
      style={delay ? ({ '--mascot-delay': `${delay}ms` } as React.CSSProperties) : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="mascot-all">
        <g className={FILL[color]}>
          <Body shape={shape} />
        </g>
        <g transform={facePosition}>
          <Face mood={mood} />
        </g>
        {/* Palm towards the viewer, so the thumb is on the side of the face. */}
        {mood === 'waving' && (
          <g transform="translate(76 40)">
            <g className="mascot-wave">
              <Hand />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};
