import * as React from 'react';
import { cn } from '@/lib/utils';

type MetricCardTextEmphasis = React.ComponentProps<'p'>;

export function MetricCardTextEmphasis({ className, ...props }: MetricCardTextEmphasis) {
  return <p className={cn('text-lg font-semibold', className)} {...props} />;
}
