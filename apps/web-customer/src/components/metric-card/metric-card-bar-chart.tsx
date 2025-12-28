import * as React from 'react';
import { cn } from '@/lib/utils';

interface BarChartDataItem {
  [key: string]: string | number;
}

interface BarChartSeries {
  name: string;
  color: string;
}

interface MetricBarChartProps extends React.ComponentProps<'div'> {
  data: BarChartDataItem[];
  dataKey: string;
  series?: BarChartSeries[];
  h?: number; // Mantine-style prop
  height?: number;
  barColor?: string;
  barGap?: number; // Gap between bars in pixels, default 4
  showLabels?: boolean;
  // Mantine props to ignore
  tickLine?: string;
  gridAxis?: string;
  withYAxis?: boolean;
  withXAxis?: boolean;
  withTooltip?: boolean;
  barProps?: Record<string, unknown>;
}

export function MetricCardBarChart({
  data,
  dataKey,
  series,
  h,
  height,
  barColor = 'hsl(var(--primary))',
  barGap = 4,
  showLabels = false,
  className,
  style,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  tickLine,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  gridAxis,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  withYAxis,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  withXAxis,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  withTooltip,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  barProps,
  ...props
}: MetricBarChartProps) {
  // Determine which keys to render
  const keysToRender = series
    ? series.map((s) => s.name)
    : Object.keys(data[0] || {}).filter(
        (key) => key !== dataKey && typeof data[0][key] === 'number'
      );

  // Find max value across all numeric fields
  const allValues = data.flatMap((item) => keysToRender.map((key) => Number(item[key]) || 0));
  const maxValue = Math.max(...allValues, 0);

  // Map series colors by name
  const colorByName =
    series?.reduce(
      (acc, s) => {
        acc[s.name] = s.color;
        return acc;
      },
      {} as Record<string, string>
    ) || {};
  return (
    <div
      className={cn('flex items-end h-full', className)}
      style={{ flexShrink: 0, height: h || height, gap: `${barGap}px`, ...style }}
      {...props}
    >
      {data.map((item, index) => {
        const label = String(item[dataKey]);

        return (
          <div key={index} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
            <div className="flex items-end gap-1 w-full flex-1">
              {keysToRender.map((key) => {
                const value = Number(item[key]) || 0;
                const barHeight = maxValue > 0 ? (value / maxValue) * 100 : 0;
                const color = colorByName[key] || barColor;

                return (
                  <div
                    key={key}
                    className="flex-1 rounded-sm transition-all hover:opacity-80"
                    style={{
                      height: `${barHeight}%`,
                      backgroundColor: color,
                      minHeight: value > 0 ? '2px' : '0',
                    }}
                    title={`${label} - ${key}: ${value}`}
                  />
                );
              })}
            </div>
            {showLabels && (
              <span className="text-xs text-muted-foreground truncate w-full text-center">
                {label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
