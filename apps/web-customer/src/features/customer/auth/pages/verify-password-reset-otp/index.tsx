import { ShieldCheck } from 'lucide-react';
import { Page } from '@/components/page';
import { VerifyPasswordResetOtpForm } from './verify-password-reset-otp-form';

export default function VerifyPasswordResetOtpPage() {
  // Email is guaranteed to exist in sessionStorage by guard
  const email = sessionStorage.getItem('password_reset_email')!;

  return (
    <Page title="Verify OTP">
      <div className="flex min-h-[calc(100vh-200px)] flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-8">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-6">
              <ShieldCheck className="h-12 w-12 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="space-y-3 text-center">
            <h1 className="text-3xl font-bold tracking-tight">Verify Your Identity</h1>
            <p className="text-base text-muted-foreground">
              We&apos;ve sent a 6-digit verification code to{' '}
              <span className="font-semibold text-foreground">{email}</span>
            </p>
          </div>

          {/* OTP Form */}
          <VerifyPasswordResetOtpForm email={email} />

          {/* Helper Text */}
          <p className="text-center text-sm text-muted-foreground">
            Didn&apos;t receive the code? Check your spam folder.
          </p>
        </div>
      </div>
    </Page>
  );
}
