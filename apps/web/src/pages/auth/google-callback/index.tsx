import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { setClientAccessToken, setClientRefreshToken } from '@/api/axios';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setIsAuthenticated } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get tokens from URL query parameters
        const accessToken = searchParams.get('access_token');
        const refreshToken = searchParams.get('refresh_token');
        const error = searchParams.get('error');

        if (error) {
          toast.error(`Google login failed: ${error}`);
          navigate(paths.auth.login);
          return;
        }

        if (!accessToken || !refreshToken) {
          toast.error('Failed to receive authentication tokens');
          navigate(paths.auth.login);
          return;
        }

        // Store tokens
        setClientAccessToken(accessToken);
        setClientRefreshToken(refreshToken);
        setIsAuthenticated(true);

        toast.success('Successfully logged in with Google');
        navigate(paths.dashboard.root);
      } catch (err) {
        console.error('Google callback error:', err);
        toast.error('An error occurred during Google login');
        navigate(paths.auth.login);
      }
    };

    handleCallback();
  }, [searchParams, navigate, setIsAuthenticated]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
        <p className="mt-4 text-muted-foreground">Completing Google login...</p>
      </div>
    </div>
  );
}
