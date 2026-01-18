import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { UpdateAccountDtoSchema, type UpdateAccountDto } from '@/api/dtos';
import { paths } from '@/routes';
import { SubmitButton } from '@/components/buttons';
import { Button } from '@/components/ui/button';
import { TextInput } from '@/components/forms';
import { FormProvider } from '@/components/forms/form-provider';
import { useGetAccountInfo, useUpdateAccount } from '@/hooks/api';
import { useAuth } from '@/hooks/use-auth';
import { handleFormErrors } from '@/utilities/form';

export function AccountSettingsForm() {
  const { data: res } = useGetAccountInfo();
  const account = res?.data;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const { mutate: updateAccount, isPending } = useUpdateAccount();

  const form = useForm<UpdateAccountDto>({
    resolver: zodResolver(UpdateAccountDtoSchema),
    defaultValues: {
      fullName: account?.fullName ?? '',
      email: account?.email ?? '',
      phone: account?.phone ?? '',
      avatar: account?.avatar ?? '',
    },
    values: { // Use values to sync with API data when it loads
      fullName: account?.fullName ?? '',
      email: account?.email ?? '',
      phone: account?.phone ?? '',
      avatar: account?.avatar ?? '',
    }
  });

  const currentAvatar = avatarPreview || account?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(account?.fullName || 'User')}&background=0ea5e9&color=fff&size=128`;

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng tải lên tệp hình ảnh');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Kích thước ảnh phải nhỏ hơn 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatarPreview(base64);
      form.setValue('avatar', base64, { shouldDirty: true });
    };
    reader.readAsDataURL(file);
  };

  const { setUser } = useAuth();
  
  const handleSubmit = form.handleSubmit((values) => {
    updateAccount(
      { variables: values },
      {
        onSuccess: (res) => {
          toast.success('Cập nhật thông tin tài khoản thành công');
          // Optimistically update or use response data
          // Assuming res.data contains the updated user
          if (res.data) {
             setUser(res.data);
          }
        },
        onError: (error) => {
          handleFormErrors(form, error);
          toast.error('Cập nhật tài khoản thất bại');
        },
      }
    );
  });

  const navigate = useNavigate();

  return (
    <FormProvider form={form} onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
        {/* Avatar Upload Section */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-white shadow-xl ring-4 ring-gray-50 dark:ring-gray-800 transition-all hover:ring-sky-100">
              <img 
                src={currentAvatar} 
                alt="Profile" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                 <Camera className="w-8 h-8 text-white drop-shadow-md" />
              </div>
            </div>
            
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange}
            />
          </div>
          <div className="text-center">
             <Button type="button" variant="outline" size="sm" onClick={handleAvatarClick}>
                Đổi ảnh đại diện
             </Button>
             <p className="mt-2 text-xs text-muted-foreground w-40 mx-auto">
                JPG, GIF hoặc PNG. Tối đa 2MB
             </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-5">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <TextInput name="fullName" label="Họ và tên" placeholder="VD: Nguyễn Văn A" required className="h-11" />
             <TextInput name="phone" label="Số điện thoại" placeholder="VD: 0912 345 678" className="h-11" />
           </div>
           
           <TextInput 
             name="email" 
             label="Địa chỉ Email" 
             placeholder="you@example.com" 
             disabled 
             className="h-11 bg-muted/50" 
             description="Địa chỉ email không thể thay đổi"
           />

           <div className="pt-4 flex items-center justify-end gap-3 border-t mt-8">
             <Button type="button" variant="ghost" onClick={() => navigate(paths.dashboard.root)}>
               Hủy
             </Button>
             <SubmitButton
               isLoading={isPending}
               className="bg-sky-600 hover:bg-sky-700 text-white min-w-[140px] h-11 shadow-lg shadow-sky-200 dark:shadow-none"
             >
               Lưu thay đổi
             </SubmitButton>
           </div>
        </div>
      </div>
    </FormProvider>
  );

}
