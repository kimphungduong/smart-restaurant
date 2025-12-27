import { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BaseModal, BaseModalProps } from './base-modal';

export interface ConfirmModalProps extends Omit<BaseModalProps, 'children' | 'title'> {
  /** The title of the confirmation modal */
  title: string;
  /** The main message to display */
  message: string | ReactNode;
  /** The text for the confirm button */
  confirmText?: string;
  /** The text for the cancel button */
  cancelText?: string;
  /** The color of the confirm button */
  confirmColor?: string;
  /** Whether the confirm action is loading */
  loading?: boolean;
  /** Function called when user confirms */
  onConfirm: () => void;
  /** Function called when user cancels */
  onCancel: () => void;
}

/**
 * Reusable confirmation modal component
 * Used for destructive actions like deleting records
 */
export function ConfirmModal({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = 'red',
  loading = false,
  onConfirm,
  onCancel,
  opened,
  onClose,
  ...props
}: ConfirmModalProps) {
  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    onCancel();
    onClose();
  };

  return (
    <BaseModal
      opened={opened}
      onClose={onClose}
      title={title}
      size="sm"
      closeOnClickOutside={!loading}
      closeOnEscape={!loading}
      {...props}
    >
      <div className="flex flex-col gap-4">
        <div className="text-sm text-muted-foreground">{message}</div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={handleCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant={confirmColor === 'red' ? 'destructive' : 'default'}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading && <Loader2 className="animate-spin" />}
            {confirmText}
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
