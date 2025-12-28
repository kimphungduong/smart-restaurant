import * as React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type MetricCardRootProps = React.ComponentProps<'div'>;

export function MetricCardRoot({ className, ...props }: MetricCardRootProps) {
  return <Card className={cn('p-4 rounded-lg shadow-none', className)} {...props} />;
}
