import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface OtpGuardProps {
  children: ReactNode;
}

const OTP_EXPIRY_TIME = 15 * 60 * 1000; // 15 minutes

function checkOtpValidity(): boolean {
  // Check sessionStorage for email and timestamp
  const storedEmail = sessionStorage.getItem('otp_email');
  const storedTimestamp = sessionStorage.getItem('otp_timestamp');

  if (!storedEmail || !storedTimestamp) {
    return false;
  }

  // Check if OTP session is expired (15 minutes)
  const timestamp = parseInt(storedTimestamp, 10);
  const isExpired = Date.now() - timestamp > OTP_EXPIRY_TIME;

  if (isExpired) {
    // Session expired, clear storage
    sessionStorage.removeItem('otp_email');
    sessionStorage.removeItem('otp_timestamp');
    return false;
  }

  return true;
}

export function OtpGuard({ children }: OtpGuardProps) {
  const isValid = checkOtpValidity();

  // Redirect to 404 if invalid
  if (!isValid) {
    return <Navigate to="/customer/*" replace />;
  }

  return children;
}
