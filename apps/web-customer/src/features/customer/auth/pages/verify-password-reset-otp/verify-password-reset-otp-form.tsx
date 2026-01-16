import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SubmitButton } from '@/components/buttons';
import { Button } from '@/components/ui/button';
import { InputOTP } from '@/components/ui/input-otp';
import { paths } from '@/features/customer';
import { useForgotPassword, useVerifyPasswordResetOtp } from '@/hooks';
import { cn } from '@/lib/utils';

interface VerifyPasswordResetOtpFormProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  email: string;
  onSuccess?: () => void;
}

export function VerifyPasswordResetOtpForm({
  email,
  onSuccess,
  className,
  ...props
}: VerifyPasswordResetOtpFormProps) {
  const navigate = useNavigate();
  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyPasswordResetOtp();
  const { mutate: resendOtp, isPending: isResending } = useForgotPassword();
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(60);

  const canResend = countdown === 0;

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length !== 6) return;

    verifyOtp(
      { variables: { email, otpCode: otp } },
      {
        onSuccess: async () => {
          // Clear password reset session from sessionStorage
          sessionStorage.removeItem('password_reset_email');
          sessionStorage.removeItem('password_reset_timestamp');

          // Navigate to login page
          navigate(paths.auth.login);

          onSuccess?.();
        },
      }
    );
  };

  const handleResend = () => {
    if (!canResend) return;

    resendOtp(
      { variables: { email } },
      {
        onSuccess: () => {
          setCountdown(60);
          setOtp('');
        },
      }
    );
  };

  return (
    <div className={cn('', className)} {...props}>
      <div className="flex flex-col gap-6">
        {/* OTP Input */}
        <div className="flex flex-col items-center gap-4">
          <InputOTP value={otp} onChange={setOtp} length={6} disabled={isVerifying} />
        </div>

        {/* Verify Button */}
        <SubmitButton
          onClick={handleVerify}
          isLoading={isVerifying}
          disabled={otp.length !== 6}
          className="w-full h-12 text-base font-semibold"
        >
          Verify Code
        </SubmitButton>

        {/* Resend Section */}
        <div className="flex items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Didn&apos;t receive the code?</span>
          <Button
            type="button"
            variant="link"
            onClick={handleResend}
            disabled={!canResend || isResending}
            className="h-auto p-0 font-semibold"
          >
            {canResend ? 'Resend' : `Resend in ${countdown}s`}
          </Button>
        </div>
      </div>
    </div>
  );
}
