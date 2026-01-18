import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ChangePasswordDtoSchema, type ChangePasswordDto } from '@/api/dtos/account';
import { paths } from '@/routes';
import { SubmitButton } from '@/components/buttons';
import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/forms';
import { FormProvider } from '@/components/forms/form-provider';
import { useAuth, useChangePassword } from '@/hooks';
import { handleFormErrors } from '@/utilities/form';

export function ChangePasswordForm() {
  const { mutate: changePassword, isPending } = useChangePassword();
  const { logout } = useAuth();

  const form = useForm<ChangePasswordDto>({
    resolver: zodResolver(ChangePasswordDtoSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmNewPassword: '' },
  });

  const handleSubmit = form.handleSubmit((values) => {
    // API expects currentPassword and newPassword only
    const payload = {
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      confirmNewPassword: values.confirmNewPassword,
    };

    changePassword(
      { variables: payload },
      {
        onSuccess: () => {
          toast.success('Đổi mật khẩu thành công');
          form.reset();
          // After password change, call logout to require re-authentication
          logout?.({
            onSuccess: () => {
              /* noop - navigation handled by AuthProvider */
            },
          });
        },
        onError: (error) => {
          handleFormErrors(form, error);
          toast.error(error.message);
        },
      }
    );
  });

  const navigate = useNavigate();

  return (
    <FormProvider form={form} onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
        <div className="space-y-4">
           <div className="bg-orange-50 dark:bg-orange-950/20 rounded-xl p-4 border border-orange-100 dark:border-orange-900/30 text-orange-800 dark:text-orange-300">
               <h4 className="font-semibold text-sm mb-1">Bảo vệ tài khoản của bạn</h4>
               <p className="text-xs opacity-90 leading-relaxed">
                  Sử dụng mật khẩu mạnh với sự kết hợp của chữ cái, số và ký tự đặc biệt để bảo vệ tài khoản của bạn.
               </p>
           </div>
        </div>

        <div className="space-y-5">
           <PasswordInput 
              name="currentPassword" 
              label="Mật khẩu hiện tại" 
              required 
              className="h-11"
              placeholder="Nhập mật khẩu hiện tại"
           />
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <PasswordInput 
                name="newPassword" 
                label="Mật khẩu mới" 
                required 
                className="h-11"
                placeholder="Nhập mật khẩu mới"
             />
             <PasswordInput 
                name="confirmNewPassword" 
                label="Xác nhận mật khẩu mới" 
                required 
                className="h-11"
                placeholder="Nhập lại mật khẩu mới"
             />
           </div>

           <div className="pt-4 flex items-center justify-end gap-3 border-t mt-8">
             <Button type="button" variant="ghost" onClick={() => navigate(paths.dashboard.root)}>
               Hủy
             </Button>
             <SubmitButton
               isLoading={isPending}
               className="bg-sky-600 hover:bg-sky-700 text-white min-w-[150px] h-11 shadow-lg shadow-sky-200 dark:shadow-none"
             >
               Đổi mật khẩu
             </SubmitButton>
           </div>
        </div>
      </div>
    </FormProvider>
  );

}
