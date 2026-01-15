import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SubmitButton } from '@/components/buttons';
import { FormProvider, PasswordInput, TextInput } from '@/components/forms';
import { app } from '@/config';
import { paths } from '@/features/customer';
import { useRegister } from '@/hooks';

const RegisterFormSchema = z
  .object({
    fullName: z.string().min(1, 'Họ và tên là bắt buộc'),
    email: z.string().email('Email không hợp lệ'),
    phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
    password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
    confirmPassword: z.string().min(1, 'Xác nhận mật khẩu là bắt buộc'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu không khớp',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof RegisterFormSchema>;

export default function CustomerRegisterPage() {
  const navigate = useNavigate();
  const { mutate: register, isPending } = useRegister();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    const variables = {
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phone,
      password: data.password,
    };

    register(
      { variables },
      {
        onSuccess: () => {
          // Store email in sessionStorage for OTP verification
          sessionStorage.setItem('otp_email', data.email);
          sessionStorage.setItem('otp_timestamp', Date.now().toString());
          // Redirect to OTP page
          navigate(paths.auth.otp, { replace: true });
        },
      }
    );
  });

  const handleGoogleRegister = () => {
    const callbackUrl = `${window.location.origin}/customer/auth/google/callback`;
    window.location.href = `${app.apiBaseUrl}/auth/google?redirect_uri=${encodeURIComponent(callbackUrl)}`;
  };

  return (
    <>
      {/* Hero Image */}
      <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-xl sm:rounded-3xl">
        <img
          alt="Join Us"
          className="h-full w-full object-cover"
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="mb-1 text-3xl font-bold drop-shadow-lg sm:text-4xl">Tham gia ngay! 🎉</h1>
          <p className="text-sm drop-shadow-md sm:text-base">
            Tạo tài khoản để trải nghiệm dịch vụ tuyệt vời.
          </p>
        </div>
      </div>

      {/* Content Card */}
      <div className="rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800 sm:rounded-3xl sm:p-8">
        {/* Register Form */}
        <FormProvider form={form} onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextInput
            name="fullName"
            label="Họ và tên"
            placeholder="Nguyễn Văn A"
            disabled={isPending}
            required
          />

          <TextInput
            name="email"
            label="Email"
            type="email"
            placeholder="example@email.com"
            disabled={isPending}
            required
          />

          <TextInput
            name="phone"
            label="Số điện thoại"
            type="tel"
            placeholder="0912345678"
            disabled={isPending}
            required
          />

          <PasswordInput
            name="password"
            label="Mật khẩu"
            placeholder="Tối thiểu 8 ký tự"
            disabled={isPending}
            required
          />

          <PasswordInput
            name="confirmPassword"
            label="Xác nhận mật khẩu"
            placeholder="Nhập lại mật khẩu"
            disabled={isPending}
            required
          />

          <SubmitButton
            isLoading={isPending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-6 text-base font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:shadow-orange-500/40 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined mr-2">person_add</span>
            <span>Đăng ký</span>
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

        {/* Google Register Button */}
        <button
          onClick={handleGoogleRegister}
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
            Đăng ký bằng Google
          </span>
        </button>

        {/* Login Link */}
        <div className="pt-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Đã có tài khoản?{' '}
            <Link
              className="font-bold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
              to={paths.auth.login}
            >
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
