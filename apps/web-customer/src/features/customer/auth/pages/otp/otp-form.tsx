import { useEffect, useState } from 'react';
import { SubmitButton } from '@/components/buttons';
import { Button } from '@/components/ui/button';
import { InputOTP } from '@/components/ui/input-otp';
import { cn } from '@/lib/utils';

interface OtpFormProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  onSuccess?: () => void;
}

export function OtpForm({ onSuccess, className, ...props }: OtpFormProps) {
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length !== 6) return;

    setIsVerifying(true);
    try {
      // TODO: Call API to verify OTP
      console.log('Verifying OTP:', otp);
      onSuccess?.();
    } catch (error) {
      console.error('OTP verification failed:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setIsResending(true);
    try {
      // TODO: Call API to resend OTP
      console.log('Resending OTP');
      setOtp('');
      setCountdown(60);
      setCanResend(false);
    } catch (error) {
      console.error('Resend OTP failed:', error);
    } finally {
      setIsResending(false);
    }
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
