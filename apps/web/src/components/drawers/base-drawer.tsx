import { ReactNode } from 'react';
import { XIcon } from 'lucide-react';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

export interface BaseDrawerProps {
  /** Drawer content */
  children: ReactNode;
  /** Drawer title */
  title: string;
  /** Whether the drawer is open */
  opened: boolean;
  /** Function to close the drawer */
  onClose: () => void;
  /** Drawer size */
  size?: string;
  /** Drawer position */
  position?: 'left' | 'right' | 'top' | 'bottom';
  /** Additional actions to show in header */
  actions?: ReactNode;
  /** Whether to show the overlay */
  withOverlay?: boolean;
  /** Whether clicking overlay closes drawer */
  closeOnClickOutside?: boolean;
  /** Whether pressing escape closes drawer */
  closeOnEscape?: boolean;
  /** Additional className */
  className?: string;
}

const sizeMap: Record<string, string> = {
  '380px': 'w-[380px]',
  '480px': 'w-[480px]',
  '720px': 'w-[720px]',
  sm: 'w-[400px]',
  md: 'w-[600px]',
  lg: 'w-[800px]',
  xl: 'w-[1000px]',
};

/**
 * Reusable drawer component that follows Shadcn design patterns
 * Can be used for details views, forms, or any side panel content
 */
export function BaseDrawer({
  children,
  title,
  opened,
  onClose,
  size = '380px',
  position = 'right',
  actions,
  className,
}: BaseDrawerProps) {
  const sizeClass = sizeMap[size] || size;

  return (
    <Sheet open={opened} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={position}
        className={cn('overflow-y-auto', sizeClass, className)}
        showCloseButton={false}
      >
        <SheetHeader className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <SheetTitle>{title}</SheetTitle>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
            <SheetClose className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none cursor-pointer p-1">
              <XIcon className="size-4" />
              <span className="sr-only">Close</span>
            </SheetClose>
          </div>
        </SheetHeader>
        <div className="mt-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
