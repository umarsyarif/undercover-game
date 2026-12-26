import React from 'react';
import { cn } from '@/lib/utils';

const COLORS = ['bg-mint', 'bg-lavender', 'bg-peach', 'bg-rose', 'bg-sky', 'bg-butter'];
// Echoes of the mascot shapes.
const SHAPES = ['rounded-full', 'rounded', 'rounded-t-full', 'rounded-tl-full rounded-br-full'];

/** One burst, about two seconds. Never catches taps. */
export const Confetti: React.FC = () => (
  <div aria-hidden className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
    {Array.from({ length: 28 }, (_, i) => (
      <span
        key={i}
        className={cn(
          'confetti absolute top-0 h-4 w-4 border-2 border-ink',
          COLORS[i % COLORS.length],
          SHAPES[i % SHAPES.length]
        )}
        style={{
          left: `${(i * 37 + 9) % 98}%`,
          animationDelay: `${(i % 7) * 100}ms`,
          animationDuration: `${1100 + (i % 5) * 170}ms`,
        }}
      />
    ))}
  </div>
);
