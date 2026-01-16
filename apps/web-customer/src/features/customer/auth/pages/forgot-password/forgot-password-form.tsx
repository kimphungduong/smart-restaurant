import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SubmitButton } from '@/components/buttons';
import { FormProvider, TextInput } from '@/components/forms';
import { paths } from '@/features/customer';
import { useForgotPassword } from '@/hooks';
import { cn } from '@/lib/utils';

const ForgotPasswordFormSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
});

type ForgotPasswordFormValues = z.infer<typeof ForgotPasswordFormSchema>;

interface ForgotPasswordFormProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  onSuccess?: () => void;
}

export function ForgotPasswordForm({ onSuccess, className, ...props }: ForgotPasswordFormProps) {
  const navigate = useNavigate();
  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(ForgotPasswordFormSchema),
    defaultValues: {
      email: '',
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    forgotPassword(
      { variables: { email: values.email } },
      {
        onSuccess: async () => {
          // Store email in sessionStorage for verify OTP page
          sessionStorage.setItem('password_reset_email', values.email);
          sessionStorage.setItem('password_reset_timestamp', Date.now().toString());

          // Navigate to verify OTP page
          navigate(paths.auth.verifyPasswordResetOtp);

          onSuccess?.();
        },
      }
    );
  });

  const isSending = isPending || form.formState.isSubmitting;

  return (
    <div className={cn('', className)} {...props}>
      <FormProvider form={form} onSubmit={handleSubmit} className="flex flex-col gap-6">
        <TextInput
          name="email"
          label="Email Address"
          type="email"
          placeholder="Enter your email"
          disabled={isSending}
          required
          className="h-12"
        />

        <SubmitButton isLoading={isSending} className="w-full h-12 text-base font-semibold">
          Send Reset Link
        </SubmitButton>
      </FormProvider>
    </div>
  );
}
