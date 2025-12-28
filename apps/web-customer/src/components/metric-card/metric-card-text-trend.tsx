import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { match } from '@/utilities/match';
import { formatPercentage } from '@/utilities/number';
import { MetricCardTextMuted, MetricCardTextMutedProps } from './metric-card-text-muted';

interface MetricCardTextTrendProps extends MetricCardTextMutedProps {
  value: number;
}

export function MetricCardTextTrend({
  value,
  children,
  className,
  ...props
}: MetricCardTextTrendProps) {
  const {
    sign,
    colorClass,
    icon: Icon,
  } = match(
    [value > 0, { sign: '+', colorClass: 'text-teal-600', icon: TrendingUp }],
    [value < 0, { sign: '', colorClass: 'text-red-600', icon: TrendingDown }],
    [true, { sign: '', colorClass: 'text-muted-foreground', icon: TrendingUp }]
  );

  return (
    <MetricCardTextMuted className={cn('whitespace-nowrap', className)} {...props}>
      <span className="flex items-center">
        <Icon className={cn('h-4 w-4', colorClass)} />
        <span className={cn('mx-1 text-inherit', colorClass)}>
          {formatPercentage(value, { prefix: sign })}
        </span>
        {children}
      </span>
    </MetricCardTextMuted>
  );
}
