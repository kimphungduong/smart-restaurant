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
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/60 transition-colors group-hover:text-primary" />
          <Input
            placeholder="Search features..."
            className="pl-12 pr-16 h-9 bg-background border border-primary/20 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:border-primary/30 cursor-pointer hover:border-primary/30 transition-colors rounded-lg text-foreground placeholder:text-primary/60"
            onClick={() => setCommandOpen(true)}
            readOnly
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none hidden h-6 select-none items-center gap-0.5 rounded border border-primary/10 bg-primary/10 px-2 font-mono text-[11px] font-medium text-primary sm:flex dark:border-primary/80 dark:bg-primary/20 dark:text-primary/80">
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
          <Search className="h-4 w-4 text-primary/60" />
          <kbd className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary/10 text-[8px] font-medium text-primary flex items-center justify-center border border-primary/10">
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
