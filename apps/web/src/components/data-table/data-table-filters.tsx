import { forwardRef } from 'react';
import { PiTrashBold as ClearIcon } from 'react-icons/pi';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type FilterValue = string | number | boolean;

export interface DataTableFilter {
  name: string;
  label: string;
  value?: FilterValue | FilterValue[];
  valueLabel?: string | string[];
  onRemove: () => void;
}

export interface DataTableFiltersProps extends React.HTMLAttributes<HTMLDivElement> {
  filters: Record<string, DataTableFilter>;
  onClear?: () => void;
}

export const DataTableFilters = forwardRef<HTMLDivElement, DataTableFiltersProps>(
  ({ filters, onClear, className, ...props }, ref) => {
    const filtersArray = Object.entries(filters);

    if (filtersArray.length === 0) {
      return null;
    }

    return (
      <div className={cn('border-t border-b py-3 px-6', className)} ref={ref} {...props}>
        <div className="flex items-center gap-2 flex-wrap">
          {filtersArray.map(([name, filter]) => {
            const label = filter.valueLabel || filter.value;

            return (
              <div key={name} className="text-sm text-muted-foreground flex items-center gap-1">
                {filter.label}:
                <Badge
                  variant="secondary"
                  className="ml-1 cursor-pointer hover:bg-secondary/80"
                  onClick={filter.onRemove}
                >
                  {Array.isArray(label) ? label.join(', ') : label}
                  <span className="ml-1">×</span>
                </Badge>
              </div>
            );
          })}

          {onClear && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-destructive hover:text-destructive hover:cursor-pointer"
              onClick={onClear}
            >
              <ClearIcon size="1rem" className="mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>
    );
  }
);

DataTableFilters.displayName = 'DataTableFilters';
