import { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

interface PasswordResetGuardProps {
  children: ReactNode;
}

/**
 * Guard to ensure user has initiated password reset flow before accessing
 * verify OTP or reset password pages
 */
export function PasswordResetGuard({ children }: PasswordResetGuardProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const email = sessionStorage.getItem('password_reset_email');
    const timestamp = sessionStorage.getItem('password_reset_timestamp');

    // Check if email exists and timestamp is not expired (e.g., 30 minutes)
    if (!email || !timestamp) {
      navigate(paths.auth.forgotPassword, { replace: true });
      return;
    }

    const now = Date.now();
    const elapsed = now - parseInt(timestamp, 10);
    const thirtyMinutes = 30 * 60 * 1000;

    if (elapsed > thirtyMinutes) {
      // Session expired, clear and redirect
      sessionStorage.removeItem('password_reset_email');
      sessionStorage.removeItem('password_reset_timestamp');
      navigate(paths.auth.forgotPassword, { replace: true });
    }
  }, [navigate]);

  return <>{children}</>;
}
