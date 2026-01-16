import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { SubmitButton } from '@/components/buttons';
import { FormProvider, PasswordInput, TextInput } from '@/components/forms';
import { app } from '@/config';
import { paths } from '@/features/customer';
import { useAuth, useLogin } from '@/hooks';

const LoginFormSchema = z.object({
  identifier: z.string().min(1, 'Email hoặc số điện thoại là bắt buộc'),
  password: z.string().min(1, 'Mật khẩu là bắt buộc'),
});

type LoginFormValues = z.infer<typeof LoginFormSchema>;

export default function CustomerLoginPage() {
  const { setIsAuthenticated } = useAuth();
  const { mutate: login, isPending } = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      identifier: 'admin@example.com',
      password: 'admin12345',
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    const variables = {
      username: data.identifier,
      password: data.password,
    };

    login(
      { variables },
      {
        onSuccess: () => {
          setIsAuthenticated(true);
          // After login, redirect to QR scanner to scan table QR
          window.location.href = paths.qrScanner;
        },
      }
    );
  });

  const handleGoogleLogin = () => {
    const callbackUrl = `${window.location.origin}/customer/auth/google/callback`;
    window.location.href = `${app.apiBaseUrl}/auth/google?redirect_uri=${encodeURIComponent(callbackUrl)}`;
  };

  return (
    <>
      {/* Hero Image */}
      <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-xl sm:rounded-3xl">
        <img
          alt="Welcome"
          className="h-full w-full object-cover"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5qlg-l6v0eF9dGIlx-28D3sXe6f7d-8bh5J3zKc32apTmc8p1t9YagwBzLst6aDPCVj2UDNnptY0AVO__V0pwut5YLCYJdHUoiPqXUofbuo8TlP9i84sBl2Xez-Q1IFG4YBIq0lBWJvW_7-0kR7dAtrDnTR2RkbdouczLLL7cqQL0DXIjE6wzHJIlPT-vIbyzhhkVcABeHHZor5_0qsZtmf5gwMeV40w8NRIkmu6JRStJKg3A9ZyiSsJfPs0eEnxHcViQkuRvSKY"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="mb-1 text-3xl font-bold drop-shadow-lg sm:text-4xl">Xin chào!</h1>
          <p className="text-sm drop-shadow-md sm:text-base">
            Chào mừng bạn quay trở lại. Đăng nhập để tiếp tục trải nghiệm.
          </p>
        </div>
      </div>

      {/* Content Card */}
      <div className="rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800 sm:rounded-3xl sm:p-8">
        {/* Login Form */}
        <FormProvider form={form} onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextInput
            name="identifier"
            label="Email hoặc Số điện thoại"
            placeholder="Ví dụ: 0912345678"
            disabled={isPending}
            className="py-5!"
            required
          />

          <PasswordInput
            name="password"
            label="Mật khẩu"
            placeholder="Nhập mật khẩu"
            disabled={isPending}
            className="py-5!"
            required
          />

          <div className="flex justify-end">
            <a
              className="text-xs font-semibold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
              href={paths.auth.forgotPassword}
            >
              Quên mật khẩu?
            </a>
          </div>

          <SubmitButton
            isLoading={isPending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-6 text-base font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:shadow-orange-500/40 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined mr-2">login</span>
            <span>Đăng nhập</span>
          </SubmitButton>
        </FormProvider>

        {/* Divider */}
        <div className="relative py-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200 dark:border-gray-700" />
          </div>
          <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
            <span className="bg-white px-4 text-gray-400 dark:bg-gray-800">Hoặc tiếp tục với</span>
          </div>
        </div>

        {/* Google Login Button */}
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="group flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white py-3.5 shadow-sm transition-all hover:bg-gray-50 hover:shadow-md active:scale-[0.98] dark:border-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600"
        >
          <svg
            className="h-5 w-5 transition-transform group-hover:scale-110"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          <span className="text-sm font-bold text-[#181411] dark:text-white">
            Đăng nhập bằng Google
          </span>
        </button>

        {/* Sign Up Link */}
        <div className="pt-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Bạn chưa có tài khoản?{' '}
            <Link
              className="font-bold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
              to={paths.auth.register}
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
