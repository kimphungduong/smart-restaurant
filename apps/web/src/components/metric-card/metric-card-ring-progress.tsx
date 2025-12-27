import * as React from 'react';
import { cn } from '@/lib/utils';

interface RingProgressSection {
  value: number;
  color: string;
}

interface MetricRingProgressProps extends React.ComponentProps<'div'> {
  label?: string;
  labelProps?: React.ComponentProps<'span'>;
  sections: RingProgressSection[];
  size?: number;
  thickness?: number;
}

export function MetricCardRingProgress({
  label,
  labelProps,
  sections,
  size = 120,
  thickness = 12,
  className,
  ...props
}: MetricRingProgressProps) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  const segmentData = sections.map((section, index) => {
    const segmentLength = (section.value / 100) * circumference;
    const currentOffset = sections
      .slice(0, index)
      .reduce((sum, s) => sum + (s.value / 100) * circumference, 0);
    return {
      ...section,
      strokeDasharray: `${segmentLength} ${circumference}`,
      strokeDashoffset: -currentOffset,
    };
  });

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} {...props}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circles - one for each section with lower opacity */}
        {sections.map((section, index) => (
          <circle
            key={`bg-${index}`}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={section.color}
            strokeWidth={thickness}
            opacity={0.15}
          />
        ))}
        {/* Progress segments */}
        {segmentData.map((segment, index) => (
          <circle
            key={index}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={thickness}
            strokeDasharray={segment.strokeDasharray}
            strokeDashoffset={segment.strokeDashoffset}
            strokeLinecap="round"
          />
        ))}
      </svg>
      {label && (
        <span
          className={cn('absolute text-center font-bold', labelProps?.className)}
          {...labelProps}
        >
          {label}
        </span>
      )}
    </div>
  );
}
