import { useCallback, useEffect, useState } from 'react';
import {
  formatDateFilterValue,
  type DateFilterValue,
} from '@/components/data-table/data-table-date-filter';

export interface DateFilterChangeParams {
  /** The name/key of the filter field */
  name: string;
  /** The display label for the filter */
  label: string;
  /** Function to update the filter state */
  onChange: (filter: { name: string; label: string; value: any; valueLabel?: string }) => void;
}

export interface UseDateFilterReturn {
  /** Current date filter value for the UI component */
  value: DateFilterValue | undefined;
  /** Handler for date filter changes */
  handleChange: (value: DateFilterValue | undefined) => void;
  /** Reset the date filter value */
  reset: () => void;
}

/**
 * Custom hook for managing date filter state and handling changes.
 * Encapsulates the logic for converting DateFilterValue to filter format
 * and managing the local state for the date filter component.
 */
export function useDateFilter(params: DateFilterChangeParams): UseDateFilterReturn {
  const { name, label, onChange } = params;
  const [value, setValue] = useState<DateFilterValue | undefined>(undefined);

  const handleChange = useCallback(
    (newValue: DateFilterValue | undefined) => {
      setValue(newValue);

      if (newValue) {
        const { filter, label: valueLabel } = formatDateFilterValue(newValue);
        // Only apply filter if we have a valid filter value
        if (filter !== null) {
          onChange({
            name,
            label,
            value: filter,
            valueLabel,
          });
        }
      } else {
        onChange({
          name,
          label,
          value: undefined,
        });
      }
    },
    [name, label, onChange]
  );

  const reset = useCallback(() => {
    setValue(undefined);
  }, []);

  return {
    value,
    handleChange,
    reset,
  };
}

/**
 * Hook for clearing date filter when external filters are cleared.
 * Should be used in conjunction with useDateFilter.
 */
export function useDateFilterClearEffect(
  /** The current filter value from the filters state */
  filterValue: any,
  /** The reset function from useDateFilter */
  reset: () => void
) {
  useEffect(() => {
    if (!filterValue) {
      reset();
    }
  }, [filterValue, reset]);
}
