import { BaseModal } from '@/components/modals/base-modal';
import { CreateUserForm } from './create-user-form';

export interface CreateUserModalProps {
  /** Whether the modal is open */
  opened: boolean;
  /** Function to close the modal */
  onClose: () => void;
}

export function CreateUserModal({ opened, onClose }: CreateUserModalProps) {
  const handleSuccess = () => {
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <BaseModal opened={opened} onClose={onClose} title="Thêm người dùng mới" size="md">
      <CreateUserForm onSuccess={handleSuccess} onCancel={handleCancel} />
    </BaseModal>
  );
}
