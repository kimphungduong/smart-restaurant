import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { client, setClientAccessToken, setClientRefreshToken } from '@/api/axios';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setIsAuthenticated } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    const handleCallback = async () => {
      // Prevent double execution in React StrictMode
      if (hasProcessed.current) return;
      hasProcessed.current = true;

      try {
        // Get temporary code from URL
        const code = searchParams.get('code');
        const error = searchParams.get('error');

        if (error) {
          toast.error(`Google login failed: ${error}`);
          navigate(paths.auth.login);
          return;
        }

        if (!code) {
          toast.error('No authorization code received');
          navigate(paths.auth.login);
          return;
        }

        // Exchange code for tokens
        const response = await client.post('/auth/oauth/exchange', { code });
        const data = response.data?.data || response.data;

        if (!data.access_token || !data.refresh_token) {
          toast.error('Failed to receive authentication tokens');
          navigate(paths.auth.login);
          return;
        }

        // Store tokens
        setClientAccessToken(data.access_token);
        setClientRefreshToken(data.refresh_token);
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
