import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { NavLink } from 'react-router-dom';
import z from 'zod';
import { setRememberMe } from '@/api/axios';
import { SubmitButton } from '@/components/buttons';
import { Checkbox, FormProvider, PasswordInput, TextInput } from '@/components/forms';
import { app } from '@/config';
import { useAuth, useLogin } from '@/hooks';
import { paths } from '@/routes';
import { SocialLoginButtons } from './social-login-buttons';

const LoginFormSchema = z.object({
  username: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof LoginFormSchema>;

interface LoginFormProps {
  onSuccess?: () => void;
  className?: string;
}

export function LoginForm({ onSuccess, className }: LoginFormProps) {
  const { setIsAuthenticated } = useAuth();
  const { mutate: login, isPending } = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      username: 'admin@example.com',
      password: 'admin12345',
      remember: true,
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    // Transform form values to API format
    const variables = {
      username: data.username,
      password: data.password,
    };

    setRememberMe(!!data.remember);

    login(
      { variables },
      {
        onSuccess: () => {
          setIsAuthenticated(true);
          onSuccess?.();
        },
      }
    );
  });

  const handleSocialLogin = (provider: 'keycloak' | 'google') => {
    if (provider === 'google') {
      // Construct callback URL
      const callbackUrl = `${window.location.origin}/auth/google/callback`;
      // Redirect to backend Google OAuth endpoint with redirect_uri
      window.location.href = `${app.apiBaseUrl}/auth/google?redirect_uri=${encodeURIComponent(callbackUrl)}`;
    } else {
      // TODO: Implement other social login providers
      console.log('Login with', provider);
    }
  };

  return (
    <div className={className}>
      <div className="mb-8">
        <h1 className="text-[28px] font-bold tracking-tight text-foreground">Sign in</h1>
        <p className="text-[15px] text-muted-foreground mt-1.5">
          Welcome back! Please enter your details.
        </p>
      </div>

      <FormProvider form={form} onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-4">
          <TextInput
            name="username"
            label="Email"
            type="email"
            placeholder="admin@example.com"
            disabled={isPending}
            className="h-10.5"
            required
          />

          <PasswordInput
            name="password"
            label="Password"
            placeholder="••••••••"
            disabled={isPending}
            className="h-10.5"
            required
          />
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <Checkbox
            name="remember"
            label="Remember me"
            className="text-[14px] select-none"
            disabled={isPending}
            tabIndex={-1}
          />
          <NavLink
            to={paths.auth.forgotPassword || '#'}
            className="text-[14px] font-semibold text-primary hover:text-primary/90 dark:text-primary dark:hover:text-primary/80 transition-colors"
            tabIndex={-1}
          >
            Forgot password?
          </NavLink>
        </div>

        <SubmitButton
          isLoading={isPending}
          className="w-full h-11 font-semibold text-[15px] bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm mt-2"
        >
          Sign in
        </SubmitButton>

        <div className="relative my-6 mt-0">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border"></div>
          </div>
          <div className="relative flex justify-center text-[12px] uppercase">
            <span className="bg-background px-3 text-muted-foreground font-medium tracking-wide">
              Or continue with
            </span>
          </div>
        </div>

        {/* Social Login Buttons */}
        <SocialLoginButtons onSocialLogin={handleSocialLogin} disabled={isPending} />

        <div className="text-center text-[14px] text-muted-foreground pt-2">
          Don't have an account?{' '}
          <NavLink
            to={paths.auth.register}
            className="font-semibold text-primary hover:text-primary/90 dark:text-primary dark:hover:text-primary/80 transition-colors"
          >
            Register
          </NavLink>
        </div>
      </FormProvider>
    </div>
  );
}
