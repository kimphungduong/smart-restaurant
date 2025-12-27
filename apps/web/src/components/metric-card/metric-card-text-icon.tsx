import * as React from 'react';
import { cn } from '@/lib/utils';

export function MetricCardIcon({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div className={cn('flex items-center justify-center rounded-md p-2', className)} {...props} />
  );
}
