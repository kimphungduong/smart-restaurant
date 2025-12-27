import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

type DataTableContentProps = React.HTMLAttributes<HTMLDivElement>;

export const DataTableContent = forwardRef<HTMLDivElement, DataTableContentProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('', className)} {...props}>
      {children}
    </div>
  )
);

DataTableContent.displayName = 'DataTableContent';
