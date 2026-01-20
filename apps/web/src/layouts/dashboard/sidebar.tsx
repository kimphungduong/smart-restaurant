import { useState } from 'react';
import { ChevronRight, TrendingUp } from 'lucide-react';
import { BiSolidCategory } from 'react-icons/bi';
import { FaUsers } from 'react-icons/fa';
import { IoFastFood } from 'react-icons/io5';
import {
  MdAttachMoney,
  MdDashboard,
  MdKitchen,
  MdReceiptLong,
  MdRestaurantMenu,
} from 'react-icons/md';
import { RiTeamFill } from 'react-icons/ri';
import { SiModin } from 'react-icons/si';
import { TbChartBar, TbPicnicTable } from 'react-icons/tb';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from '@/components/logo';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { paths } from '@/routes/paths';

const menuItems = [
  {
    title: 'Trang chủ',
    href: paths.dashboard.home,
    icon: MdDashboard,
    section: 'TỔNG QUAN',
  },
  // Management section
  {
    title: 'Người dùng',
    icon: FaUsers,
    section: 'QUẢN LÝ',
    isExpandable: true,
    children: [
      {
        title: 'Danh sách',
        href: paths.dashboard.management.users.list,
      },
    ],
  },
  {
    title: 'Danh mục',
    icon: BiSolidCategory,
    section: 'QUẢN LÝ',
    isExpandable: true,
    children: [
      {
        title: 'Danh sách',
        href: paths.dashboard.management.categories.list,
      },
    ],
  },
  {
    title: 'Bổ sung',
    icon: SiModin,
    section: 'QUẢN LÝ',
    isExpandable: true,
    children: [
      {
        title: 'Danh sách',
        href: paths.dashboard.management.modifiers.list,
      },
    ],
  },
  {
    title: 'Món ăn',
    icon: IoFastFood,
    section: 'QUẢN LÝ',
    isExpandable: true,
    children: [
      {
        title: 'Danh sách',
        href: paths.dashboard.management.menu.list,
      },
      {
        title: 'Thêm',
        href: paths.dashboard.management.menu.add,
      },
    ],
  },
  {
    title: 'Đơn hàng',
    icon: MdReceiptLong,
    section: 'QUẢN LÝ',
    isExpandable: true,
    children: [
      {
        title: 'Danh sách',
        href: paths.dashboard.management.orders.list,
      },
    ],
  },
  {
    title: 'Bàn',
    icon: TbPicnicTable,
    section: 'QUẢN LÝ',
    isExpandable: true,
    children: [
      {
        title: 'Danh sách',
        href: paths.dashboard.management.tables.list,
      },
      {
        title: 'In QR',
        href: paths.dashboard.management.tables.qrPrints,
      },
    ],
  },
  // Staff Apps - Direct links (không có menu con)
  {
    title: 'Doanh thu',
    href: paths.dashboard.reports.revenue,
    icon: MdAttachMoney,
    section: 'BÁO CÁO',
  },
  {
    title: 'Món bán chạy',
    href: paths.dashboard.reports.topItems,
    icon: TbChartBar,
    section: 'BÁO CÁO',
  },
  {
    title: 'Phân tích',
    href: paths.dashboard.reports.analytics,
    icon: TrendingUp,
    section: 'BÁO CÁO',
  },
  {
    title: 'Nhân viên',
    icon: RiTeamFill,
    section: 'NHÂN VIÊN',
    isExpandable: true,
    children: [
      {
        title: 'Phục vụ',
        href: paths.staff.waiter,
        icon: MdRestaurantMenu,
      },
      {
        title: 'Bếp',
        href: paths.staff.kitchen,
        icon: MdKitchen,
      },
    ],
  },
];

interface AdminSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const groupedItems = menuItems.reduce(
    (acc, item) => {
      if (!acc[item.section]) {
        acc[item.section] = [];
      }
      acc[item.section].push(item);
      return acc;
    },
    {} as Record<string, typeof menuItems>
  );

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex h-16 items-center px-2 shrink-0">
        <Logo to={paths.dashboard.root} />
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-4 py-6 min-h-0">
        <nav className="space-y-6">
          {Object.entries(groupedItems).map(([section, items]) => (
            <div key={section}>
              <h3 className="mb-3 px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {section}
              </h3>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;

                  // Handle expandable items
                  if (item.isExpandable) {
                    const isExpanded = expandedSections.includes(item.title);
                    const hasActiveChild = item.children?.some(
                      (child) => location.pathname === child.href
                    );

                    return (
                      <div key={item.title}>
                        <button
                          onClick={() => toggleSection(item.title)}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 rounded-md px-4 py-3 text-sm font-semibold transition-all',
                            hasActiveChild
                              ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary'
                              : 'text-muted-foreground hover:bg-primary/10 hover:text-primary dark:hover:bg-primary/20 dark:hover:text-primary'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="h-5 w-5" />
                            {item.title}
                          </div>
                          <ChevronRight
                            className={cn(
                              'h-4 w-4 transition-transform duration-200',
                              isExpanded && 'rotate-90'
                            )}
                          />
                        </button>
                        <div
                          className={cn(
                            'overflow-hidden transition-all duration-200',
                            isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                          )}
                        >
                          {item.children && (
                            <div className="ml-7 mt-1.5 space-y-1 border-l-2 pl-4">
                              {item.children.map((child) => {
                                return (
                                  <Link
                                    key={child.href}
                                    to={child.href}
                                    className={cn(
                                      'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                      location.pathname === child.href
                                        ? 'text-primary dark:text-primary'
                                        : 'text-muted-foreground hover:text-foreground'
                                    )}
                                  >
                                    {child.title}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // Handle regular items (direct links)
                  const isActive =
                    location.pathname === item.href ||
                    location.pathname.startsWith(item.href + '/');

                  return (
                    <div key={item.href}>
                      <Link
                        to={item.href!}
                        className={cn(
                          'flex items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold transition-all',
                          isActive
                            ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary'
                            : 'text-muted-foreground hover:bg-primary/10 hover:text-primary dark:hover:bg-primary/20 dark:hover:text-primary'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                        {item.title}
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex h-full w-72 flex-col border-r bg-background">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose?.()}>
        <SheetContent side="left" className="p-0 w-72 overflow-hidden" showCloseButton={false}>
          <div className="flex h-full flex-col overflow-hidden">{sidebarContent}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}
