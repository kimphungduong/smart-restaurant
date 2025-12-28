import { forwardRef } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { PiExport as ExportIcon } from 'react-icons/pi';
import { Button, type buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ExportButtonProps = React.ComponentProps<typeof Button> &
  Pick<VariantProps<typeof buttonVariants>, 'variant' | 'size'>;

export const ExportButton = forwardRef<HTMLButtonElement, ExportButtonProps>(
  ({ className, children, variant = 'outline', ...props }, ref) => (
    <Button
      ref={ref}
      variant={variant}
      className={cn('border-gray-400 hover:cursor-pointer text-xs', className)}
      {...props}
    >
      <ExportIcon className="size-3" />
      {children}
    </Button>
  )
);

ExportButton.displayName = 'ExportButton';
