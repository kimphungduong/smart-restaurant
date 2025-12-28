import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export function PageHeader({ children, title, breadcrumbs, className, ...props }: PageHeaderProps) {
  return (
    <header className={cn('mb-8 flex items-start justify-between', className)} {...props}>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>

        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mt-2 flex items-center space-x-1 text-sm text-muted-foreground">
            {breadcrumbs.map((breadcrumb, index) => (
              <div key={breadcrumb.label} className="flex items-center">
                {index > 0 && <ChevronRight className="h-4 w-4 mx-1" />}
                {breadcrumb.href ? (
                  <Link to={breadcrumb.href} className="hover:text-foreground transition-colors">
                    {breadcrumb.label}
                  </Link>
                ) : (
                  <span className="text-foreground">{breadcrumb.label}</span>
                )}
              </div>
            ))}
          </nav>
        )}
      </div>

      {children}
    </header>
  );
}
