import React, { useEffect, useRef } from 'react';
import { ArrowLeft, HelpCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Tone = 'lavender' | 'butter' | 'sky' | 'peach' | 'rose' | 'mint';

const TONE: Record<Tone, string> = {
  lavender: 'bg-lavender',
  butter: 'bg-butter',
  sky: 'bg-sky',
  peach: 'bg-peach',
  rose: 'bg-rose',
  mint: 'bg-mint',
};

/** Actions every in-game screen offers. App provides them once. */
export interface GameActions {
  onHelp: () => void;
  onLeave: () => void;
}

// Clear of the notch when the phone is on its side.
const SIDES =
  'pl-[max(1.25rem,theme(spacing.safe-left))] pr-[max(1.25rem,theme(spacing.safe-right))]';

interface ScreenProps {
  /** The pastel that identifies the game phase. */
  tone: Tone;
  title: React.ReactNode;
  subtitle?: string;
  /** Small line or chips between the header buttons. */
  eyebrow?: React.ReactNode;
  /** Step back without losing anything. */
  onBack?: () => void;
  /** Abandon the game. Shown as an X, so it never looks like a step back. */
  onLeave?: () => void;
  onHelp?: () => void;
  footer?: React.ReactNode;
  /** Lets card grids use more of a desktop screen. */
  wide?: boolean;
  /** Fills the whole screen with the pastel. */
  filled?: boolean;
  children?: React.ReactNode;
}

export const Screen: React.FC<ScreenProps> = ({
  tone,
  title,
  subtitle,
  eyebrow,
  onBack,
  onLeave,
  onHelp,
  footer,
  wide = false,
  filled = false,
  children,
}) => {
  const screenRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const column = cn('mx-auto w-full', SIDES, wide ? 'max-w-[880px]' : 'max-w-[560px]');

  // Screens replace each other without a page load, so the previous scroll
  // position and focus would otherwise carry over.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!screenRef.current?.contains(document.activeElement)) {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, []);

  // The phone's status bar takes the header's colour, so they read as one.
  useEffect(() => {
    const color = headerRef.current && getComputedStyle(headerRef.current).backgroundColor;
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [tone]);

  const helpButton = onHelp && (
    <Button variant="outline" size="icon" onClick={onHelp} aria-label="Cara main">
      <HelpCircle aria-hidden className="h-6 w-6" />
    </Button>
  );
  // On its own, the help button shares the title's line.
  const hasTopRow = Boolean(onBack || onLeave || eyebrow);

  return (
    <div ref={screenRef} className={cn('flex min-h-dvh flex-col', filled && TONE[tone])}>
      <header ref={headerRef} className={cn('pt-safe-top', TONE[tone], !filled && 'border-b-3 border-ink')}>
        <div className={cn(column, 'py-5')}>
          {hasTopRow && (
            <div className="mb-3 flex min-h-12 items-center gap-3">
              {onBack && (
                <Button variant="outline" size="icon" onClick={onBack} aria-label="Kembali">
                  <ArrowLeft aria-hidden className="h-6 w-6" />
                </Button>
              )}
              {onLeave && (
                <Button variant="outline" size="icon" onClick={onLeave} aria-label="Keluar dari permainan">
                  <X aria-hidden className="h-6 w-6" />
                </Button>
              )}
              <div className="flex min-w-0 flex-1 flex-wrap gap-2 text-sm font-bold">{eyebrow}</div>
              {helpButton}
            </div>
          )}
          <div className="flex items-start gap-4">
            <h1
              ref={titleRef}
              tabIndex={-1}
              className="min-w-0 flex-1 text-balance break-words font-display text-4xl font-extrabold leading-[1.15] tracking-tight outline-none"
            >
              {title}
            </h1>
            {!hasTopRow && helpButton}
          </div>
          {subtitle && <p className="mt-2 text-pretty font-medium">{subtitle}</p>}
        </div>
      </header>

      <main
        className={cn(
          column,
          'flex flex-1 flex-col pt-6',
          footer ? 'pb-6' : 'pb-[max(1.5rem,theme(spacing.safe-bottom))]',
        )}
      >
        {children}
      </main>

      {/* Sticky rather than fixed: it keeps its own space, so it can never
          cover the last row. */}
      {footer && (
        <footer className="sticky bottom-0 border-t-3 border-ink bg-cream">
          <div
            className={cn(
              'mx-auto flex w-full max-w-[560px] flex-col gap-3 pb-[max(1.25rem,theme(spacing.safe-bottom))] pt-4',
              SIDES,
            )}
          >
            {footer}
          </div>
        </footer>
      )}
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-sm font-bold">{children}</span>
);

export const Panel: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <div className={cn('rounded-2xl border-3 border-ink bg-paper p-5', className)}>{children}</div>
);
