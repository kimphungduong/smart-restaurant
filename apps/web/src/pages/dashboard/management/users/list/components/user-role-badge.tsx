import { UserRole } from '@/api/entities';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserRoleBadgeProps {
  role: UserRole;
  className?: string;
}

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  ADMIN: { label: 'Admin', className: 'bg-blue-500 text-white border-blue-500' },
  BASIC: { label: 'Basic', className: 'bg-teal-500 text-white border-teal-500' },
  WAITER: { label: 'Phục vụ', className: 'bg-orange-500 text-white border-orange-500' },
  KITCHEN_STAFF: { label: 'Bếp', className: 'bg-red-500 text-white border-red-500' },
};

export function UserRoleBadge({ role, className }: UserRoleBadgeProps) {
  const config = roleConfig[role];

  return <Badge className={cn(config.className, className)}>{config.label}</Badge>;
}
