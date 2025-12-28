import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import styles from './notification-bell.module.css';

interface NotificationBellProps {
  hasNotification?: boolean;
  className?: string;
}

const mockNotifications = [
  {
    id: '1',
    title: 'New user registered',
    description: 'John Doe just created an account',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: '2',
    title: 'System update',
    description: 'New version available',
    time: '5 hours ago',
    unread: true,
  },
  {
    id: '3',
    title: 'Storage warning',
    description: 'Storage is 80% full',
    time: '1 day ago',
    unread: false,
  },
  {
    id: '4',
    title: 'Backup completed',
    description: 'Daily backup finished successfully',
    time: '2 days ago',
    unread: false,
  },
];

export function NotificationBell({ hasNotification = true, className }: NotificationBellProps) {
  const handleMarkAllRead = () => {
    console.log('Mark all as read');
  };

  return (
    <div className={cn('relative', className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full hover:text-blue-500 active:bg-blue-100 hover:bg-transparent dark:hover:bg-transparent dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            <div className="relative">
              <Bell className={`h-5 w-5 transition-all ${styles.bellIcon}`} />
              {hasNotification && (
                <span className={styles.pulseContainer}>
                  <span className={styles.pulseOuter}></span>
                  <span className={styles.pulseInner}></span>
                </span>
              )}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80" sideOffset={8}>
          <DropdownMenuLabel className="flex items-center justify-between">
            <span className="font-semibold">Notifications</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 cursor-pointer transition-colors"
              onClick={handleMarkAllRead}
            >
              <CheckCheck className="mr-1 h-3 w-3" />
              Mark all read
            </Button>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <ScrollArea className="h-80">
            {mockNotifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex flex-col items-start gap-1 p-3 cursor-pointer focus:bg-accent"
              >
                <div className="flex w-full items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium leading-none">{notification.title}</p>
                      {notification.unread && (
                        <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{notification.description}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{notification.time}</p>
              </DropdownMenuItem>
            ))}
          </ScrollArea>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
