import { toast } from 'sonner';
import { z } from 'zod';
import { removeAllTokens, setClientAccessToken, setClientRefreshToken } from '@/api/axios';
import {
  ExchangeOAuthCodeRequestSchema,
  LoginRequestSchema,
  LoginResponseSchema,
  RefreshTokenRequestSchema,
  RegisterRequestSchema,
  RegisterResponseSchema,
  ResendVerificationRequestSchema,
  VerifyEmailRequestSchema,
} from '@/api/dtos';
import { createPostMutationHook } from '@/api/helpers';

export const useLogin = createPostMutationHook({
  endpoint: '/auth/login',
  bodySchema: LoginRequestSchema,
  responseSchema: LoginResponseSchema,
  rMutationParams: {
    onSuccess: (res) => {
      setClientAccessToken(res.data.access_token);
      setClientRefreshToken(res.data.refresh_token);
      toast.success('You have successfully logged in');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  },
});

export const useRegister = createPostMutationHook({
  endpoint: '/auth/register',
  bodySchema: RegisterRequestSchema,
  responseSchema: z.any(),
  rMutationParams: {
    onSuccess: () => {
      toast.success('Please check your email to verify your account');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  },
});

export const useLogout = createPostMutationHook({
  endpoint: '/auth/logout',
  bodySchema: z.undefined(),
  responseSchema: z.any(),
  rMutationParams: {
    onSuccess: () => {
      removeAllTokens();
      toast.success('You have successfully logged out');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  },
});

export const useRefreshToken = createPostMutationHook({
  endpoint: '/auth/refresh',
  bodySchema: RefreshTokenRequestSchema,
  responseSchema: LoginResponseSchema,
  rMutationParams: {
    onSuccess: (res) => {
      setClientAccessToken(res.data.access_token);
      setClientRefreshToken(res.data.refresh_token);
    },
    onError: (error) => {
      toast.error(error.message);
      removeAllTokens();
    },
  },
});

// Helper hook that automatically provides the refresh token
export const useLogoutWithRefreshToken = () => {
  const logoutMutation = useLogout();

  const logout = (options?: Parameters<typeof logoutMutation.mutate>[1]) => {
    logoutMutation.mutate({ variables: undefined }, options);
  };

  return {
    ...logoutMutation,
    mutate: logout,
  };
};

export const useExchangeOAuthCode = createPostMutationHook({
  endpoint: '/auth/oauth/exchange',
  bodySchema: ExchangeOAuthCodeRequestSchema,
  responseSchema: LoginResponseSchema,
  rMutationParams: {
    onSuccess: (res) => {
      setClientAccessToken(res.data.access_token);
      setClientRefreshToken(res.data.refresh_token);
      toast.success('Successfully logged in with Google');
    },
    onError: (error) => {
      toast.error(error.message || 'Google login failed');
    },
  },
});

export const useVerifyEmail = createPostMutationHook({
  endpoint: '/auth/verify-email',
  bodySchema: VerifyEmailRequestSchema,
  responseSchema: z.any(),
  rMutationParams: {
    onSuccess: () => {
      toast.success('Email verified successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Invalid or expired OTP code');
    },
  },
});

export const useResendVerification = createPostMutationHook({
  endpoint: '/auth/resend-verification',
  bodySchema: ResendVerificationRequestSchema,
  responseSchema: RegisterResponseSchema,
  rMutationParams: {
    onSuccess: () => {
      toast.success('Verification code sent to your email');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to resend verification code');
    },
  },
});

export const useForgotPassword = createPostMutationHook({
  endpoint: '/auth/forgot-password',
  bodySchema: z.object({ email: z.string().email() }),
  responseSchema: z.any(),
  rMutationParams: {
    onSuccess: () => {
      toast.success('Password reset OTP sent to your email');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to send password reset email');
    },
  },
});

export const useVerifyPasswordResetOtp = createPostMutationHook({
  endpoint: '/auth/verify-password-reset-otp',
  bodySchema: z.object({
    email: z.string().email(),
    otpCode: z.string().length(6),
  }),
  responseSchema: z.any(),
  rMutationParams: {
    onSuccess: () => {
      toast.success('Password reset successfully! Check your email for the new password.');
    },
    onError: (error) => {
      toast.error(error.message || 'Invalid or expired OTP code');
    },
  },
});
