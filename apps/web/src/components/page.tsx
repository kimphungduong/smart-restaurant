import { forwardRef, ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { app } from '@/config';
import { cn } from '@/lib/utils';

interface PageProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  meta?: ReactNode;
  title: string;
}

export const Page = forwardRef<HTMLDivElement, PageProps>(
  ({ children, title = '', meta, className, ...other }, ref) => {
    return (
      <>
        <Helmet>
          <title>{`${title} | ${app.name}`}</title>
          {meta}
        </Helmet>

        <div ref={ref} className={cn(className)} {...other}>
          {children}
        </div>
      </>
    );
  }
);
