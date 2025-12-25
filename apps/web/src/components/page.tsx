import { forwardRef, ReactNode, useEffect } from 'react';
import { app } from '@/config';
import { cn } from '@/lib/utils';

interface PageProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title: string;
}

export const Page = forwardRef<HTMLDivElement, PageProps>(
  ({ children, title = '', className, ...other }, ref) => {
    useEffect(() => {
      document.title = title ? `${title} | ${app.name}` : app.name;
    }, [title]);
    return (
      <>
        <div ref={ref} className={cn(className)} {...other}>
          {children}
        </div>
      </>
    );
  }
);
