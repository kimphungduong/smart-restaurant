import { useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { CommandSearch } from '@/components/command-search';
import { Divider } from '@/components/divider';
import { ModeThemeToggle } from '@/components/mode-theme-toggle';
import { NotificationBell } from '@/components/notification-bell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserMenu } from '@/components/user-menu';

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <header className="flex h-16 items-center justify-between bg-background px-4 md:px-6">
      {/* Mobile Menu Button */}
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </Button>

      {/* Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-sm">
        {/* Desktop Search */}
        <div className="relative w-full group hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-400 transition-colors group-hover:text-blue-600" />
          <Input
            placeholder="Search features..."
            className="pl-12 pr-16 h-9 bg-background border border-blue-200 focus-visible:ring-1 focus-visible:ring-blue-200 focus-visible:border-blue-300 cursor-pointer hover:border-blue-300 transition-colors rounded-lg text-blue-900 placeholder:text-blue-400"
            onClick={() => setCommandOpen(true)}
            readOnly
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none hidden h-6 select-none items-center gap-0.5 rounded border border-blue-100 bg-blue-50 px-2 font-mono text-[11px] font-medium text-blue-600 sm:flex dark:border-blue-900 dark:bg-blue-950 dark:text-blue-400">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>

        {/* Mobile Search Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-9 w-9 relative"
          onClick={() => setCommandOpen(true)}
        >
          <Search className="h-4 w-4 text-blue-400" />
          <kbd className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-blue-50 text-[8px] font-medium text-blue-600 flex items-center justify-center border border-blue-100">
            K
          </kbd>
        </Button>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Notification Button */}
        {/* <Divider orientation="vertical" variant="line" height="24px" /> */}

        <NotificationBell />
        <Divider orientation="vertical" variant="line" height="24px" />
        <ModeThemeToggle />
        {/* User Menu */}
        <UserMenu />
      </div>

      {/* Command Search Dialog */}
      <CommandSearch open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
}
