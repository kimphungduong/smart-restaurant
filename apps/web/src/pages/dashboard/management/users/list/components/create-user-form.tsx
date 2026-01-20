import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { CreateUserDtoSchema, type CreateUserDto } from '@/api/dtos';
import { UserRole, UserStatus } from '@/api/entities';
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
import { useCreateUser } from '@/hooks';

export interface CreateUserFormProps {
  /** Function called when user is successfully created */
  onSuccess?: () => void;
  /** Function called when form is cancelled */
  onCancel?: () => void;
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

export function CreateUserForm({ onSuccess, onCancel }: CreateUserFormProps) {
  const createUser = useCreateUser();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<CreateUserDto>({
    username: '',
    email: '',
    fullName: '',
    password: '',
    role: 'BASIC',
    status: 'ACTIVE',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = CreateUserDtoSchema.safeParse(formData);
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

    try {
      await createUser.mutateAsync({
        variables: formData,
      });

      toast.success('User created successfully');

      setFormData({
        username: '',
        email: '',
        fullName: '',
        password: '',
        role: 'BASIC',
        status: 'ACTIVE',
      });
      onSuccess?.();
    } catch {
      toast.error('Failed to create user. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">
          Username <span className="text-red-500">*</span>
        </Label>
        <Input
          id="username"
          placeholder="Nhập tên đăng nhập"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          disabled={createUser.isPending}
          autoFocus
          aria-invalid={!!errors.username}
        />
        {errors.username && <p className="text-sm text-red-500">{errors.username}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">
          Email <span className="text-red-500">*</span>
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="Nhập địa chỉ email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          disabled={createUser.isPending}
          aria-invalid={!!errors.email}
        />
        {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">
          Full Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="fullName"
          placeholder="Nhập họ và tên"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          disabled={createUser.isPending}
          aria-invalid={!!errors.fullName}
        />
        {errors.fullName && <p className="text-sm text-red-500">{errors.fullName}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">
          Password <span className="text-red-500">*</span>
        </Label>
        <Input
          id="password"
          type="password"
          placeholder="Nhập mật khẩu"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          disabled={createUser.isPending}
          aria-invalid={!!errors.password}
        />
        {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">
          Role <span className="text-red-500">*</span>
        </Label>
        <Select
          value={formData.role}
          onValueChange={(value) => setFormData({ ...formData, role: value as UserRole })}
          disabled={createUser.isPending}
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
          disabled={createUser.isPending}
        >
          <SelectTrigger id="status" className="w-full">
            <SelectValue placeholder="Select status" />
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
        <Button variant="ghost" onClick={onCancel} disabled={createUser.isPending} type="button">
          Cancel
        </Button>
        <Button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
          disabled={createUser.isPending}
        >
          {createUser.isPending && <Loader2 className="animate-spin" />}
          Create User
        </Button>
      </div>
    </form>
  );
}
