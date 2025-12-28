import * as React from 'react';
import { cn } from '@/lib/utils';

export type MetricCardTextMutedProps = React.ComponentProps<'p'>;

export function MetricCardTextMuted({ className, ...props }: MetricCardTextMutedProps) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />;
}
