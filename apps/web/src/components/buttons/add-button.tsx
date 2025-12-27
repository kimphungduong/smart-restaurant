import { forwardRef } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { PiPlus as AddIcon } from 'react-icons/pi';
import { Button, type buttonVariants } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export type AddButtonProps = React.ComponentProps<typeof Button> &
  Pick<VariantProps<typeof buttonVariants>, 'variant' | 'size'> & {
    label?: string;
  };

export const AddButton = forwardRef<HTMLButtonElement, AddButtonProps>(
  ({ className, children, variant = 'outline', label, ...props }, ref) => {
    const button = (
      <Button
        ref={ref}
        variant={variant}
        className={cn('border-gray-400 hover:cursor-pointer text-xs', className)}
        {...props}
      >
        <AddIcon className="size-3" />
        {children}
      </Button>
    );

    if (label) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      );
    }

    return button;
  }
);

AddButton.displayName = 'AddButton';
