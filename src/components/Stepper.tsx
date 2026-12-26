import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StepperProps {
  /** What is being counted, for the button labels. */
  label: string;
  value: number;
  canDecrease: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  large?: boolean;
}

export const Stepper: React.FC<StepperProps> = ({
  label,
  value,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
  large = false,
}) => (
  <div className="ml-auto flex shrink-0 items-center gap-1">
    <Button variant="outline" size="icon" aria-label={`Kurangi ${label}`} disabled={!canDecrease} onClick={onDecrease}>
      <Minus aria-hidden className="h-5 w-5" strokeWidth={3} />
    </Button>
    <span
      aria-live="polite"
      className={cn('text-center font-display font-extrabold', large ? 'w-14 text-4xl' : 'w-10 text-2xl')}
    >
      {value}
    </span>
    <Button variant="outline" size="icon" aria-label={`Tambah ${label}`} disabled={!canIncrease} onClick={onIncrease}>
      <Plus aria-hidden className="h-5 w-5" strokeWidth={3} />
    </Button>
  </div>
);
