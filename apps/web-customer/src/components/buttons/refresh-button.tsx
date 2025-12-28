import { forwardRef } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { PiClockCounterClockwise as RefreshIcon } from 'react-icons/pi';
import { Button, type buttonVariants } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export type RefreshButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  'children' | 'variant' | 'size'
> &
  Pick<VariantProps<typeof buttonVariants>, 'variant' | 'size'> & {
    label?: string;
  };

export const RefreshButton = forwardRef<HTMLButtonElement, RefreshButtonProps>(
  ({ label = 'Refresh', variant = 'outline', size = 'icon', className, ...props }, ref) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          ref={ref}
          variant={variant}
          size={size}
          className={cn('hover:cursor-pointer', className)}
          {...props}
        >
          <RefreshIcon className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
);

RefreshButton.displayName = 'RefreshButton';
