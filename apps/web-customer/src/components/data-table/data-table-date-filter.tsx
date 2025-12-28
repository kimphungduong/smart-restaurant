import { useState } from 'react';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { date } from '@/utilities/date';

export interface DateFilterValue {
  type: 'quick' | 'custom';
  quick?: string;
  from?: Date;
  to?: Date;
}

export interface DataTableDateFilterProps {
  value?: DateFilterValue;
  onChange: (value: DateFilterValue | undefined) => void;
  placeholder?: string;
}

const QUICK_FILTER_OPTIONS = [
  { value: '5m', label: 'Last 5 minutes' },
  { value: '1h', label: 'Last hour' },
  { value: '1d', label: 'Last day' },
  { value: '1w', label: 'Last week' },
  { value: '1M', label: 'Last month' },
  { value: 'custom', label: 'Custom range' },
];

function getDateForQuickFilter(option: string): Date {
  const now = date();

  switch (option) {
    case '5m':
      return now.subtract(5, 'minutes').toDate();
    case '1h':
      return now.subtract(1, 'hour').toDate();
    case '1d':
      return now.subtract(1, 'day').toDate();
    case '1w':
      return now.subtract(1, 'week').toDate();
    case '1M':
      return now.subtract(1, 'month').toDate();
    default:
      return now.toDate();
  }
}

export function DataTableDateFilter({
  value,
  onChange,
  placeholder = 'Filter by date',
}: DataTableDateFilterProps) {
  const getInitialOption = () => {
    if (!value) return null;
    if (value.type === 'quick') return value.quick || null;
    if (value.type === 'custom') return 'custom';
    return null;
  };

  const [selectedOption, setSelectedOption] = useState<string | null>(getInitialOption);

  const handleQuickFilterChange = (option: string | null) => {
    if (option === null) {
      setSelectedOption(null);
      onChange(undefined);
      return;
    }

    // Immediately update local state to prevent UI flickering
    setSelectedOption(option);

    if (option === 'custom') {
      // Initialize custom with existing dates if any
      onChange({
        type: 'custom',
        from: value?.from,
        to: value?.to,
      });
    } else {
      onChange({
        type: 'quick',
        quick: option,
      });
    }
  };

  const handleCustomDateChange = (field: 'from' | 'to', newDate: Date | null) => {
    if (selectedOption === 'custom') {
      const updatedValue: DateFilterValue = {
        type: 'custom',
        from: field === 'from' ? newDate || undefined : value?.from,
        to: field === 'to' ? newDate || undefined : value?.to,
      };

      onChange(updatedValue);
    }
  };

  // Prevent mouse down events from propagating to prevent popup from closing
  const handleContainerMouseDown = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  return (
    <div className="min-w-60 max-w-75 space-y-4" onMouseDown={handleContainerMouseDown}>
      <Select value={selectedOption || undefined} onValueChange={handleQuickFilterChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {QUICK_FILTER_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedOption === 'custom' && (
        <div className="space-y-3 pt-3 border-t">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            Select date range:
          </p>
          <div className="space-y-2">
            <DatePicker
              placeholder="From date"
              value={value?.from || null}
              onChange={(date) => handleCustomDateChange('from', date)}
              clearable
              maxDate={value?.to}
              className="w-full"
              onMouseDown={(e) => e.stopPropagation()}
            />
            <DatePicker
              placeholder="To date"
              value={value?.to || null}
              onChange={(date) => handleCustomDateChange('to', date)}
              clearable
              minDate={value?.from}
              className="w-full"
              onMouseDown={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function formatDateFilterValue(value: DateFilterValue): { filter: any; label: string } {
  if (value.type === 'quick' && value.quick) {
    const option = QUICK_FILTER_OPTIONS.find((opt) => opt.value === value.quick);
    const fromDate = getDateForQuickFilter(value.quick);

    return {
      filter: { $gte: fromDate.toISOString() },
      label: option?.label || 'Quick filter',
    };
  }

  if (value.type === 'custom') {
    if (value.from && value.to) {
      return {
        filter: { $between: [value.from.toISOString(), value.to.toISOString()] },
        label: `${date(value.from).format('MMM DD')} - ${date(value.to).format('MMM DD')}`,
      };
    }

    if (value.from) {
      return {
        filter: { $gte: value.from.toISOString() },
        label: `From ${date(value.from).format('MMM DD, YYYY')}`,
      };
    }

    if (value.to) {
      return {
        filter: { $lte: value.to.toISOString() },
        label: `Until ${date(value.to).format('MMM DD, YYYY')}`,
      };
    }

    // Return null for custom type with no dates selected
    return { filter: null, label: 'Custom range' };
  }

  return { filter: null, label: '' };
}
