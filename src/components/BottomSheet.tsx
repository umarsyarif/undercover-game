import React, { useLayoutEffect, useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BottomSheetProps {
  isOpen: boolean;
  title: string;
  description?: React.ReactNode;
  /** Leave out to make the sheet impossible to dismiss. */
  onClose?: () => void;
  /** Use alertdialog when it interrupts to confirm something. */
  role?: 'dialog' | 'alertdialog';
  children?: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  title,
  description,
  onClose,
  role = 'dialog',
  children,
}) => {
  // Radix returns focus to its own trigger, and these sheets have none.
  const openerRef = useRef<Element | null>(null);
  useLayoutEffect(() => {
    if (isOpen) openerRef.current = document.activeElement;
  }, [isOpen]);

  const restoreFocus = (event: Event) => {
    event.preventDefault();
    const opener = openerRef.current;
    // The opener is gone when confirming moved on to another screen.
    const target =
      opener?.isConnected && opener !== document.body ? opener : document.querySelector('h1');
    (target as HTMLElement | null)?.focus({ preventScroll: true });
  };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={open => !open && onClose?.()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          role={role}
          onCloseAutoFocus={restoreFocus}
          {...(description ? {} : { 'aria-describedby': undefined })}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[min(92dvh,calc(100dvh-theme(spacing.safe-top)-0.5rem))] w-full max-w-[560px] flex-col gap-5 overflow-y-auto rounded-t-2xl border-3 border-b-0 border-ink bg-paper p-5 pb-[max(1.25rem,theme(spacing.safe-bottom))] outline-none duration-150 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom"
        >
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title className="break-words font-display text-2xl font-extrabold leading-tight">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="mt-1 font-medium text-ink-muted">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {onClose && role === 'dialog' && (
              <DialogPrimitive.Close asChild>
                <Button variant="outline" size="icon" aria-label="Tutup">
                  <X aria-hidden className="h-6 w-6" />
                </Button>
              </DialogPrimitive.Close>
            )}
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
