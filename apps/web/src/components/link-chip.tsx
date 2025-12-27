import { forwardRef } from 'react';
import { NavLink } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface LinkChipProps extends React.HTMLAttributes<HTMLDivElement> {
  href?: string;
  inline?: boolean;
  size?: 'xs' | 'sm' | 'default' | 'lg';
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  checked?: boolean;
}

const sizeClasses = {
  xs: 'text-xs px-1.5 py-0.5',
  sm: 'text-sm px-2 py-1',
  default: 'px-2.5 py-1',
  lg: 'text-base px-3 py-1.5',
};

export const LinkChip = forwardRef<HTMLDivElement, LinkChipProps>(
  (
    { size = 'xs', variant = 'outline', checked = false, inline, href, className, ...props },
    ref
  ) => {
    const badgeContent = (
      <Badge
        {...props}
        ref={ref}
        variant={variant}
        className={cn(
          sizeClasses[size],
          inline ? 'inline-block' : 'block',
          checked && 'ring-2 ring-primary',
          className
        )}
      />
    );

    if (href) {
      return (
        <NavLink to={href} className="inline-block">
          {badgeContent}
        </NavLink>
      );
    }

    return badgeContent;
  }
);
