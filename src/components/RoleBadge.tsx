import React from 'react';
import { CircleHelp, EyeOff, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlayerRole } from '../types/gameTypes';

export const ROLE_NAME: Record<PlayerRole, string> = {
  civilian: 'Civilian',
  undercover: 'Undercover',
  mrwhite: 'Mr. White',
};

const ICON = { civilian: Shield, undercover: EyeOff, mrwhite: CircleHelp };

const STYLE: Record<PlayerRole, string> = {
  civilian: 'bg-stone text-ink',
  undercover: 'bg-ink text-white',
  mrwhite: 'border-dashed bg-paper text-ink',
};

interface RoleBadgeProps {
  role: PlayerRole;
  size?: 'sm' | 'lg';
  className?: string;
}

/** Icon and label, never a pastel: mascots are pastel, and a match would read as a clue. */
export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, size = 'sm', className }) => {
  const Icon = ICON[role];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap border-ink font-bold',
        size === 'lg'
          ? 'gap-2 rounded-xl border-3 px-5 py-2 text-2xl'
          : 'gap-1.5 rounded-full border-2 px-3 py-1 text-sm',
        STYLE[role],
        className
      )}
    >
      <Icon aria-hidden className={size === 'lg' ? 'h-7 w-7' : 'h-4 w-4'} />
      {ROLE_NAME[role]}
    </span>
  );
};
