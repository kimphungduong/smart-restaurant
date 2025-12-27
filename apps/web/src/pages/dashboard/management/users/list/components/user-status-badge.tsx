import { UserStatus } from '@/api/entities';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserStatusBadgeProps {
  status: UserStatus;
  className?: string;
}

const statusConfig: Record<UserStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'bg-green-500 text-white border-green-500' },
  INACTIVE: { label: 'Inactive', className: 'bg-gray-500 text-white border-gray-500' },
  SUSPENDED: { label: 'Suspended', className: 'bg-red-500 text-white border-red-500' },
  PENDING: { label: 'Pending', className: 'bg-yellow-500 text-white border-yellow-500' },
};

export function UserStatusBadge({ status, className }: UserStatusBadgeProps) {
  const config = statusConfig[status];

  return <Badge className={cn(config.className, className)}>{config.label}</Badge>;
}
