import { Input } from '@/components/ui/input';
import type { UseDataTableReturn } from './use-data-table';

interface DataTableTextInputFilterProps
  extends Pick<UseDataTableReturn, 'filters'>,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  name: string;
  label: string;
}

export function DataTableTextInputFilter({
  name,
  label,
  filters,
  ...props
}: DataTableTextInputFilterProps) {
  return (
    <Input
      {...props}
      value={(filters.filters[name]?.value as string) || ''}
      onChange={(e) => filters.change({ name, label, value: e.currentTarget.value })}
    />
  );
}
