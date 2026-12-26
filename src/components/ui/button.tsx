import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

// Pressing pushes the button into its own shadow.
const raised =
  'border-3 border-ink shadow-hard active:translate-x-1 active:translate-y-1 active:shadow-none disabled:translate-x-0 disabled:translate-y-0 disabled:bg-stone disabled:text-ink-muted disabled:shadow-none';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-bold transition-[transform,box-shadow] duration-75 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        default: `${raised} bg-ink text-white`,
        destructive: `${raised} bg-paper text-danger`,
        outline: `${raised} bg-paper text-ink`,
        secondary: `${raised} bg-paper text-ink`,
        ghost: 'text-ink underline-offset-4 hover:underline',
        link: 'text-ink underline decoration-2 underline-offset-4',
      },
      size: {
        default: 'min-h-14 px-5 py-2 text-lg leading-tight',
        sm: 'min-h-12 px-4 py-1 text-base',
        lg: 'min-h-16 px-6 py-2 text-xl',
        icon: 'h-12 w-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
