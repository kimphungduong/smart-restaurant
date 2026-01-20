import { Loader2 } from 'lucide-react';
import { BaseDrawer } from '@/components/drawers';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGetUser } from '@/hooks';
import { formatDate } from '@/utilities/date';
import { firstLetters } from '@/utilities/text';
import { UserRoleBadge } from './user-role-badge';
import { UserStatusBadge } from './user-status-badge';

export interface UserDetailDrawerProps {
  /** Whether the drawer is open */
  opened: boolean;
  /** Function to close the drawer */
  onClose: () => void;
  /** User ID to display details for */
  userId: string | null;
  /** Function called when edit button is clicked */
  onEdit?: (userId: string) => void;
  /** Function called when delete button is clicked */
  onDelete?: (userId: string) => void;
}

export function UserDetailDrawer({
  opened,
  onClose,
  userId,
  onEdit,
  onDelete,
}: UserDetailDrawerProps) {
  const {
    data: response,
    isLoading,
    error,
  } = useGetUser({
    route: { id: userId! },
    options: { enabled: !!userId && opened },
  });

  const user = response?.data;

  const handleEdit = () => {
    if (user && onEdit) {
      onEdit(user.id);
    }
  };

  const handleDelete = () => {
    if (user && onDelete) {
      onDelete(user.id);
    }
  };

  return (
    <BaseDrawer
      opened={opened}
      onClose={onClose}
      title="Chi tiết người dùng"
      size="420px"
      actions={
        user && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer text-blue-500 border-0 shadow-none bg-background hover:bg-blue-50 hover:text-blue-500"
              onClick={handleEdit}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer text-red-500 border-0 shadow-none bg-background hover:bg-red-50 hover:text-red-500"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        )
      }
    >
      <div className="relative min-h-50 px-4 pb-6">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && <p className="text-center py-12 text-destructive">Failed to load user details</p>}

        {user && (
          <div className="space-y-6">
            {/* User Avatar and Basic Info */}
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback>{firstLetters(user.fullName)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-1">{user.fullName}</h3>
                <p className="text-sm text-muted-foreground mb-2">@{user.username}</p>
                <div className="flex gap-2">
                  <UserRoleBadge role={user.role} />
                  <UserStatusBadge status={user.status} />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold uppercase text-muted-foreground">
                Contact Information
              </h5>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Email</span>
                <span className="text-sm">{user.email}</span>
              </div>
            </div>

            {/* Account Information */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold uppercase text-muted-foreground">
                Account Information
              </h5>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">User ID</span>
                <Badge variant="outline">{user.id.slice(0, 8)}...</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Created</span>
                <span className="text-sm">{formatDate(user.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Last Updated</span>
                <span className="text-sm">{formatDate(user.updatedAt)}</span>
              </div>
              {user.deletedAt && (
                <div className="flex justify-between">
                  <span className="text-sm text-destructive">Deleted</span>
                  <span className="text-sm text-destructive">{formatDate(user.deletedAt)}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </BaseDrawer>
  );
}
