import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { client, setClientAccessToken, setClientRefreshToken } from '@/api/axios';
import { SubmitButton } from '@/components/buttons/submit-button';
import { FormProvider } from '@/components/forms/form-provider';
import { PasswordInput } from '@/components/forms/password-input';
import { TextInput } from '@/components/forms/text-input';
import { useAuth } from '@/hooks/use-auth';

const loginSchema = z.object({
  username: z.string().min(1, 'Vui lòng nhập tên đăng nhập hoặc email'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { setIsAuthenticated } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      username: 'admin@example.com',
      password: 'admin12345',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await client.post('/auth/login', data);
      const loginData = response.data.data || response.data;

      // Save tokens
      if (loginData.access_token) {
        setClientAccessToken(loginData.access_token);
      }
      if (loginData.refresh_token) {
        setClientRefreshToken(loginData.refresh_token);
      }
      setIsAuthenticated(true);
    } catch (err: any) {
      const errorData = err.response?.data;
      let errorMessage = 'Đăng nhập thất bại. Vui lòng thử lại.';

      if (errorData?.message) {
        if (Array.isArray(errorData.message)) {
          errorMessage = errorData.message.join(', ');
        } else if (typeof errorData.message === 'string') {
          errorMessage = errorData.message;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white dark:bg-[#1a1613] rounded-2xl shadow-2xl p-8 border border-gray-100 dark:border-gray-800">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <span className="material-symbols-outlined text-primary text-4xl">
                admin_panel_settings
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Admin Login</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Đăng nhập vào hệ thống quản trị
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-red-600 dark:text-red-400 text-xl">
                error
              </span>
              <p className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</p>
            </div>
          )}

          {/* Form */}
          <FormProvider form={form} onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <TextInput
              name="username"
              label="Tên đăng nhập hoặc Email"
              placeholder="admin@example.com"
              required
              autoComplete="username"
              disabled={isLoading}
            />

            <PasswordInput
              name="password"
              label="Mật khẩu"
              placeholder="Nhập mật khẩu của bạn"
              required
              autoComplete="current-password"
              disabled={isLoading}
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                />
                <span className="text-gray-600 dark:text-gray-400">Ghi nhớ đăng nhập</span>
              </label>
              <Link
                to="/admin/forgot-password"
                className="text-primary hover:text-orange-700 font-medium"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <SubmitButton
              isLoading={isLoading}
              className="w-full h-12 bg-primary hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg"
            >
              Đăng nhập
            </SubmitButton>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white dark:bg-[#1a1613] text-gray-500">Hoặc</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Chưa có tài khoản?{' '}
                <Link
                  to="/admin/register"
                  className="text-primary hover:text-orange-700 font-semibold"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </FormProvider>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors text-sm"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
            <span>Quay về trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
