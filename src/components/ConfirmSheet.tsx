import React from 'react';
import { Button } from '@/components/ui/button';
import { BottomSheet } from './BottomSheet';

interface ConfirmSheetProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Makes cancelling the prominent choice. */
  isDestructive?: boolean;
}

/** Asks before something that cannot be undone. Focus starts on cancel; Escape cancels. */
export const ConfirmSheet: React.FC<ConfirmSheetProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  isDestructive = false,
}) => {
  const confirm = (
    <Button key="confirm" variant={isDestructive ? 'destructive' : 'default'} onClick={onConfirm}>
      {confirmLabel}
    </Button>
  );
  const cancel = (
    <Button key="cancel" variant={isDestructive ? 'default' : 'outline'} onClick={onCancel} autoFocus>
      {cancelLabel}
    </Button>
  );

  return (
    <BottomSheet isOpen={isOpen} title={title} description={description} onClose={onCancel} role="alertdialog">
      <div className="flex flex-col gap-3">{isDestructive ? [cancel, confirm] : [confirm, cancel]}</div>
    </BottomSheet>
  );
};
