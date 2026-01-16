import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SubmitButton } from '@/components/buttons';
import { Button } from '@/components/ui/button';
import { InputOTP } from '@/components/ui/input-otp';
import { paths } from '@/features/customer';
import { useResendVerification, useVerifyEmail } from '@/hooks';
import { cn } from '@/lib/utils';

interface OtpFormProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  email: string;
  onSuccess?: () => void;
}

export function OtpForm({ email, onSuccess, className, ...props }: OtpFormProps) {
  const navigate = useNavigate();
  const { mutate: verifyEmail, isPending: isVerifying } = useVerifyEmail();
  const { mutate: resendVerification, isPending: isResending } = useResendVerification();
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

    verifyEmail(
      { variables: { email, otpCode: otp } },
      {
        onSuccess: async () => {
          // Clear OTP session from sessionStorage
          sessionStorage.removeItem('otp_email');
          sessionStorage.removeItem('otp_timestamp');

          navigate(paths.auth.login);

          onSuccess?.();
        },
      }
    );
  };

  const handleResend = () => {
    if (!canResend) return;

    resendVerification(
      { variables: { email } },
      {
        onSuccess: () => {
          setOtp('');
          setCountdown(60);
        },
      }
    );
  };

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      {/* OTP Input */}
      <div className="flex flex-col items-center gap-4">
        <InputOTP length={6} value={otp} onChange={setOtp} disabled={isVerifying} />

        {/* Timer/Resend */}
        <div className="text-sm">
          {canResend ? (
            <Button
              variant="link"
              onClick={handleResend}
              disabled={isResending}
              className="h-auto p-0 text-primary"
            >
              {isResending ? 'Sending...' : 'Resend code'}
            </Button>
          ) : (
            <p className="text-muted-foreground">
              Resend code in <span className="font-semibold text-foreground">{countdown}s</span>
            </p>
          )}
        </div>
      </div>

      {/* Verify Button */}
      <SubmitButton
        onClick={handleVerify}
        disabled={otp.length !== 6}
        isLoading={isVerifying}
        className="w-full h-12 text-base font-semibold"
      >
        Verify Email
      </SubmitButton>
    </div>
  );
}
