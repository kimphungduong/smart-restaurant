import { forwardRef } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { Button, type buttonVariants } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export type ContentButtonProps = React.ComponentProps<typeof Button> &
  Pick<VariantProps<typeof buttonVariants>, 'variant' | 'size'> & {
    icon?: React.ComponentType<any>;
    text?: string;
    label?: string;
  };

export const ContentButton = forwardRef<HTMLButtonElement, ContentButtonProps>(
  ({ className, children, variant = 'outline', icon: Icon, text, label, ...props }, ref) => {
    const button = (
      <Button
        ref={ref}
        variant={variant}
        className={cn(
          'border-gray-400 hover:cursor-pointer text-xs flex items-center gap-2',
          className
        )}
        {...props}
      >
        {Icon && <Icon className="size-4" />}
        {text && <span>{text}</span>}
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

ContentButton.displayName = 'ContentButton';
