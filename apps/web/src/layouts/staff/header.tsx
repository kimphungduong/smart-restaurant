import { Link, useLocation } from 'react-router-dom';
import { Menu, ChevronRight } from 'lucide-react';
import { ModeThemeToggle } from '@/components/mode-theme-toggle';
import { NotificationBell } from '@/components/notification-bell';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/user-menu';
import { paths } from '@/routes/paths';

interface StaffHeaderProps {
  onMenuClick: () => void;
}

const getPageConfig = (pathname: string) => {
  if (pathname.includes(paths.staff.waiterOrders)) {
    return {
      title: 'Quản lý đơn hàng',
      breadcrumbs: [
        { label: 'Dashboard', href: paths.dashboard.home },
        { label: 'Waiter ', href: paths.staff.waiterOrders },
        { label: 'Orders' },
      ],
    };
  }
  if (pathname.includes(paths.staff.waiterTables)) {
    return {
      title: 'Quản lý bàn',
      breadcrumbs: [
        { label: 'Dashboard', href: paths.dashboard.home },
        { label: 'Waiter ', href: paths.staff.waiterTables },
        { label: 'Tables' },
      ],
    };
  }
  if (pathname.includes(paths.staff.waiterBills)) {
    return {
      title: 'Hóa đơn',
      breadcrumbs: [
        { label: 'Dashboard', href: paths.dashboard.home },
        { label: 'Waiter ', href: paths.staff.waiterBills },
        { label: 'Bills' },
      ],
    };
  }
  if (pathname.includes(paths.staff.kitchen)) {
    return {
      title: 'Quản lý bếp',
      breadcrumbs: [
        { label: 'Dashboard', href: paths.dashboard.home },
        { label: 'Kitchen', href: paths.staff.kitchen },
        { label: 'Kitchen' },
      ],
    };
  }
  return { title: '', breadcrumbs: [] };
};

export function StaffHeader({ onMenuClick }: StaffHeaderProps) {
  const location = useLocation();
  const config = getPageConfig(location.pathname);

  return (
    <header className="flex h-auto min-h-[4rem] py-2 items-center justify-between bg-background px-4 md:px-6">
      {/* Mobile Menu Button - Show only on mobile */}
      <Button variant="ghost" size="icon" className="lg:hidden mr-2" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </Button>

      {/* Page Title & Breadcrumbs */}
      {config.title && (
        <div className="flex flex-col py-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground mt-2">{config.title}</h1>
          <div className="hidden sm:flex items-center space-x-1 text-sm text-muted-foreground mt-2">
            {config.breadcrumbs.map((crumb, idx) => (
              <div key={idx} className="flex items-center">
                {idx > 0 && <ChevronRight className="h-4 w-4 mx-1" />}
                {crumb.href ? (
                  <Link to={crumb.href} className="hover:text-foreground transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-foreground">{crumb.label}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Right Section */}
      <div className="flex items-center gap-4 ml-auto">
        <NotificationBell />
        <ModeThemeToggle />
        {/* User Menu */}
        <UserMenu />
      </div>
    </header>
  );
}
