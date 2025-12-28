import { Link } from 'react-router-dom';
import { QrLogo } from '@/components/icons';
import { cn } from '@/lib/utils';

interface LogoProps {
  to?: string;
  className?: string;
  showTitle?: boolean;
  showSubtitle?: boolean;
}

export function Logo({ to = '/', className, showTitle = true, showSubtitle = true }: LogoProps) {
  const logoContent = (
    <>
      <div className="flex h-20 w-20 items-center justify-center rounded-lg ">
        <QrLogo size={40} className="text-orange-500" />
      </div>
      <div className="flex flex-col">
        {showTitle && (
          <span className="text-xl font-bold tracking-tight leading-none whitespace-nowrap">
            Dashboard
          </span>
        )}
        {showSubtitle && (
          <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase leading-none">
            Smart Restaurant
          </span>
        )}
      </div>
    </>
  );

  return (
    <Link
      to={to}
      className={cn('flex items-center gap-0.5 transition-opacity hover:opacity-80', className)}
    >
      {logoContent}
    </Link>
  );
}
