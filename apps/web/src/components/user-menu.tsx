import { LogOut, Settings, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import { paths } from '@/routes';

export function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  /* handleSettings removed */

  const getAvatarSrc = () => {
    if (user?.avatar) return user.avatar;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=0ea5e9&color=fff&size=128`;
  };

  // Get user initials for avatar fallback (just in case image fails)
  const getUserInitials = () => {
    if (!user?.email) return 'U';
    return user.email.split('@')[0].substring(0, 2).toUpperCase();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-10 w-10 rounded-full hover:ring-2 hover:ring-sky-500/40 active:ring-sky-500/60 focus:ring-2 focus:ring-sky-500/40 hover:bg-sky-50 active:bg-sky-100 dark:hover:bg-sky-950 dark:active:bg-sky-900 hover:cursor-pointer transition-all"
        >
          <Avatar className="h-10 w-10 border-2 border-primary/10">
            <AvatarImage src={getAvatarSrc()} alt={user?.fullName || 'User'} className="object-cover" />
            <AvatarFallback className="bg-sky-600 text-white font-bold text-sm">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end" forceMount sideOffset={8}>
        <DropdownMenuLabel className="font-normal py-3 flex items-center">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary/10">
              <AvatarImage src={getAvatarSrc()} alt={user?.fullName || 'User'} className="object-cover" />
              <AvatarFallback className="bg-sky-600 text-white font-bold">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-semibold leading-none truncate">
                {user?.fullName || 'User'}
              </p>
              <p className="text-xs leading-none text-muted-foreground break-all">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={() => navigate(paths.account.settings + '?tab=general')}
          className="flex items-center cursor-pointer py-2.5 text-blue-600 dark:text-blue-400 focus:text-blue-700 dark:focus:text-blue-300 focus:bg-blue-50 dark:focus:bg-blue-900/20"
        >
          <User className="mr-3 h-4 w-4" />
          <span className="font-medium">Tài khoản</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => navigate(paths.account.settings + '?tab=password')}
          className="flex items-center cursor-pointer py-2.5 text-orange-600 dark:text-orange-400 focus:text-orange-700 dark:focus:text-orange-300 focus:bg-orange-50 dark:focus:bg-orange-900/20"
        >
          <div className="mr-3 h-4 w-4 flex items-center justify-center">
            <Settings className="h-4 w-4" />
          </div>
          <span className="font-medium">Đổi mật khẩu</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="flex items-center cursor-pointer text-red-600 dark:text-red-400 focus:text-red-700 dark:focus:text-red-300 focus:bg-red-50 dark:focus:bg-red-900/20 py-2.5"
          onClick={handleLogout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          <span className="font-medium">Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
