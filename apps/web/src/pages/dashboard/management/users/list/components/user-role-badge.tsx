import { UserRole } from '@/api/entities';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserRoleBadgeProps {
  role: UserRole;
  className?: string;
}

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', className: 'bg-violet-500 text-white border-violet-500' },
  ADMIN: { label: 'Admin', className: 'bg-blue-500 text-white border-blue-500' },
  BASIC: { label: 'Basic', className: 'bg-teal-500 text-white border-teal-500' },
  ANONYMOUS: { label: 'Anonymous', className: 'bg-gray-500 text-white border-gray-500' },
  SYSTEM: { label: 'System', className: 'bg-gray-900 text-white border-gray-900' },
};

export function UserRoleBadge({ role, className }: UserRoleBadgeProps) {
  const config = roleConfig[role];

  return <Badge className={cn(config.className, className)}>{config.label}</Badge>;
}
