import { Home } from 'lucide-react';
import { MdRestaurantMenu, MdReceipt, MdKitchen } from 'react-icons/md';
import { TbPicnicTable } from 'react-icons/tb';
import { Link, useLocation } from 'react-router-dom';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { paths } from '@/routes/paths';

const waiterMenuItems = [
  {
    title: 'Đơn hàng',
    href: paths.staff.waiterOrders,
    icon: MdRestaurantMenu,
  },
  {
    title: 'Bàn',
    href: paths.staff.waiterTables,
    icon: TbPicnicTable,
  },
  {
    title: 'Hóa đơn',
    href: paths.staff.waiterBills,
    icon: MdReceipt,
  },
];

const kitchenMenuItems = [
  {
    title: 'Quản lý bếp',
    href: paths.staff.kitchen,
    icon: MdKitchen,
  },
];

interface StaffSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function StaffSidebar({ open, onClose }: StaffSidebarProps) {
  const location = useLocation();
  
  // Detect if we're on Kitchen or Waiter routes
  const isKitchen = location.pathname.includes('/staff/kitchen');
  const menuItems = isKitchen ? kitchenMenuItems : waiterMenuItems;
  const sidebarTitle = isKitchen ? 'Kitchen' : 'Waiter';
  const accentColor = isKitchen ? 'bg-emerald-600' : 'bg-orange-600';
  const activeColor = isKitchen 
    ? 'bg-emerald-50 text-emerald-600' 
    : 'bg-orange-50 text-orange-600';
  const Icon = isKitchen ? MdKitchen : MdRestaurantMenu;

  const sidebarContent = (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 px-6 py-4 border-b shrink-0">
        <div className="flex items-center gap-2">
          <div className={cn("flex items-center justify-center w-10 h-10 rounded-lg text-white", accentColor)}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-bold text-base">{sidebarTitle}</span>
            <span className="truncate text-xs text-muted-foreground">Smart Restaurant</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-4 py-6">
        <nav className="space-y-2">
          {menuItems.map((item) => {
             const ItemIcon = item.icon;
             const isActive = location.pathname === item.href;
             
             return (
               <Link
                 key={item.href}
                 to={item.href}
                 className={cn(
                   'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                   isActive
                     ? activeColor
                     : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                 )}
               >
                 <ItemIcon className="w-5 h-5" />
                 {item.title}
               </Link>
             );
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t mt-auto">
        <Link
          to={paths.dashboard.home}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-2"
        >
          <Home className="w-4 h-4" />
          <span>Quay về Dashboard</span>
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex h-full w-64 flex-col border-r bg-background">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose?.()}>
        <SheetContent side="left" className="p-0 w-64 overflow-hidden" showCloseButton={false}>
          <div className="flex h-full flex-col overflow-hidden">{sidebarContent}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}
