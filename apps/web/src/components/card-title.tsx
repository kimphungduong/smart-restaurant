import { forwardRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface CardTitleProps {
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  withBorder?: boolean;
  className?: string;
}

export const CardTitle = forwardRef<HTMLDivElement, CardTitleProps>(
  ({ title, description, className, actions, withBorder = true, ...props }, ref) => (
    <div ref={ref} className={cn('p-4', withBorder && 'border-b', className)} {...props}>
      <div className="flex items-center justify-between">
        <div>
          <h5 className="text-lg font-semibold">{title}</h5>
          {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </div>
        {actions}
      </div>
    </div>
  )
);

CardTitle.displayName = 'CardTitle';
