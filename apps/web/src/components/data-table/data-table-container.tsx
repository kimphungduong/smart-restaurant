import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type DataTableContainerProps = React.HTMLAttributes<HTMLDivElement>;

export function DataTableContainer({ children, className, ...props }: DataTableContainerProps) {
  return (
    <Card className={cn('gap-0 py-0', className)} {...props}>
      {children}
    </Card>
  );
}
