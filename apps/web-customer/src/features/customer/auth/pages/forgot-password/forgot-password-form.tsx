import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { SubmitButton } from '@/components/buttons';
import { FormProvider, TextInput } from '@/components/forms';
import { cn } from '@/lib/utils';

const ForgotPasswordFormSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
});

type ForgotPasswordFormValues = z.infer<typeof ForgotPasswordFormSchema>;

interface ForgotPasswordFormProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  onSuccess?: () => void;
}

export function ForgotPasswordForm({ onSuccess, className, ...props }: ForgotPasswordFormProps) {
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(ForgotPasswordFormSchema),
    defaultValues: {
      email: '',
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      // TODO: Call API to send reset password email
      console.log('Sending reset password email to:', values.email);
      onSuccess?.();
    } catch (error) {
      console.error('Send reset password failed:', error);
    }
  });

  const isSending = form.formState.isSubmitting;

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
