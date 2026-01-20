import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { UpdateUserDtoSchema, type UpdateUserDto } from '@/api/dtos';
import { User, UserRole, UserStatus } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUpdateUser } from '@/hooks';

export interface EditUserFormProps {
  /** User data to edit */
  user: User;
  /** Function called when user is successfully updated */
  onSuccess?: () => void;
  /** Function called when form is cancelled */
  onCancel?: () => void;
  /** Additional className */
  className?: string;
}

const roleOptions = [
  { value: 'BASIC', label: 'Basic' },
  { value: 'WAITER', label: 'Phục vụ' },
  { value: 'KITCHEN_STAFF', label: 'Bếp' },
  { value: 'ADMIN', label: 'Admin' },
] satisfies Array<{ value: UserRole; label: string }>;

const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'PENDING', label: 'Pending' },
] satisfies Array<{ value: UserStatus; label: string }>;

export function EditUserForm({ user, onSuccess, onCancel, className }: EditUserFormProps) {
  const { mutate: updateUser, isPending } = useUpdateUser();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<UpdateUserDto>({
    fullName: user.fullName,
    role: user.role,
    status: user.status,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = UpdateUserDtoSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    updateUser(
      {
        route: { id: user.id },
        variables: formData,
      },
      {
        onSuccess: () => {
          toast.success('User updated successfully');
          onSuccess?.();
        },
        onError: () => {
          toast.error('Failed to update user. Please try again.');
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="space-y-4">
        {/* Read-only user information */}
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" value={user.username} readOnly className="bg-muted" />
          <p className="text-xs text-muted-foreground">Username cannot be changed</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user.email} readOnly className="bg-muted" />
          <p className="text-xs text-muted-foreground">Email cannot be changed</p>
        </div>

        {/* Editable fields */}
        <div className="space-y-2">
          <Label htmlFor="fullName">
            Full Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="fullName"
            placeholder="Nhập họ và tên"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            disabled={isPending}
            autoFocus
            aria-invalid={!!errors.fullName}
          />
          {errors.fullName && <p className="text-sm text-red-500">{errors.fullName}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">
            Role <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.role}
            onValueChange={(value) => setFormData({ ...formData, role: value as UserRole })}
            disabled={isPending}
          >
            <SelectTrigger id="role" className="w-full">
              <SelectValue placeholder="Chọn vai trò người dùng" />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.role && <p className="text-sm text-red-500">{errors.role}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">
            Status <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData({ ...formData, status: value as UserStatus })}
            disabled={isPending}
          >
            <SelectTrigger id="status" className="w-full">
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-red-500">{errors.status}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-4">
          {onCancel && (
            <Button
              variant="ghost"
              onClick={onCancel}
              disabled={isPending}
              type="button"
              className="cursor-pointer"
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={isPending}
            className="bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
          >
            {isPending && <Loader2 className="animate-spin" />}
            Update User
          </Button>
        </div>
      </div>
    </form>
  );
}
