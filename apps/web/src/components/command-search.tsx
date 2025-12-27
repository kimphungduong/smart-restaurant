import { useEffect, useState } from 'react';
import { FileText, LayoutDashboard, Search, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { paths } from '@/routes/paths';

interface CommandItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
}

const commandItems: CommandItem[] = [
  // {
  //   id: 'dashboard',
  //   title: 'Dashboard',
  //   description: 'Get full information about current system status',
  //   icon: <LayoutDashboard className="h-5 w-5 text-muted-foreground" />,
  //   path: paths.admin.dashboard,
  // },
  // {
  //   id: 'users',
  //   title: 'User List',
  //   description: 'View all users',
  //   icon: <Users className="h-5 w-5 text-muted-foreground" />,
  //   path: paths.admin.users.list,
  // },
  // {
  //   id: 'audit-logs',
  //   title: 'Audit Logs',
  //   description: 'View audit trail',
  //   icon: <FileText className="h-5 w-5 text-muted-foreground" />,
  //   path: paths.admin.audit.list,
  // },
];

interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandSearch({ open, onOpenChange }: CommandSearchProps) {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const filteredItems = search
    ? commandItems.filter(
        (item) =>
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase())
      )
    : commandItems;

  const handleSelect = (path: string) => {
    setSearch('');
    navigate(path);
    setTimeout(() => {
      onOpenChange(false);
    }, 10);
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 max-w-2xl gap-0 top-[10%]! sm:top-[20%]! translate-y-0!"
        showCloseButton={false}
      >
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            placeholder="Search feature"
            className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none border-0 focus-visible:ring-0 placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        <div className="max-h-75 overflow-y-auto p-2">
          {filteredItems.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">No results found.</div>
          )}
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleSelect(item.path)}
              className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left hover:bg-accent transition-colors cursor-pointer"
            >
              <div>{item.icon}</div>
              <div className="flex-1">
                <div className="font-medium text-sm">{item.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{item.description}</div>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
