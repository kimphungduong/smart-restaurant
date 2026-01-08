import { ReactNode } from 'react';
import { CardTitle } from '@/components/card-title';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ContainerProps extends React.ComponentProps<'div'> {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
  withBorder?: boolean;
}
export function Container({
  children,
  title,
  description,
  actions,
  className,
  contentClassName = 'p-0',
  withBorder = true,
  ...props
}: ContainerProps) {
  return (
    <Card className={cn('pt-0 gap-0', className)} {...props}>
      {(title || actions) && (
        <CardTitle
          title={title}
          description={description}
          actions={actions}
          withBorder={withBorder}
        />
      )}
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
