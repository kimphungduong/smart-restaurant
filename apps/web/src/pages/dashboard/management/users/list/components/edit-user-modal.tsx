import { Loader2 } from 'lucide-react';
import { BaseModal } from '@/components/modals/base-modal';
import { useGetUser } from '@/hooks';
import { EditUserForm } from './edit-user-form';

export interface EditUserModalProps {
  /** Whether the modal is open */
  opened: boolean;
  /** Function to close the modal */
  onClose: () => void;
  /** User ID to edit */
  userId: string | null;
}

export function EditUserModal({ opened, onClose, userId }: EditUserModalProps) {
  const {
    data: response,
    isLoading,
    error,
  } = useGetUser({
    route: { id: userId! },
    options: { enabled: !!userId && opened },
  });

  const user = response?.data;

  const handleSuccess = () => {
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <BaseModal opened={opened} onClose={onClose} title="Chỉnh sửa người dùng" size="md">
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {error && <p className="text-center py-8 text-red-500">Failed to load user details</p>}

      {user && <EditUserForm user={user} onSuccess={handleSuccess} onCancel={handleCancel} />}
    </BaseModal>
  );
}
