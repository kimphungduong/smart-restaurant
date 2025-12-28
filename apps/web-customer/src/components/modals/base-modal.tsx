import { ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export interface BaseModalProps {
  /** Modal content */
  children: ReactNode;
  /** Modal title */
  title: string;
  /** Whether the modal is open */
  opened: boolean;
  /** Function to close the modal */
  onClose: () => void;
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Whether to center the modal */
  centered?: boolean;
  /** Whether clicking overlay closes modal */
  closeOnClickOutside?: boolean;
  /** Whether pressing escape closes modal */
  closeOnEscape?: boolean;
}

const sizeClasses = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

/**
 * Reusable modal component that follows Shadcn design patterns
 * Can be used for forms, confirmations, or any other modal content
 */
export function BaseModal({
  children,
  title,
  opened,
  onClose,
  size = 'md',
  centered = true,
  closeOnClickOutside = true,
  closeOnEscape = true,
}: BaseModalProps) {
  return (
    <Dialog open={opened} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={`${sizeClasses[size]} ${!centered ? 'top-[20%] translate-y-[-20%]' : ''}`}
        onPointerDownOutside={(e) => {
          if (!closeOnClickOutside) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          if (!closeOnEscape) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
