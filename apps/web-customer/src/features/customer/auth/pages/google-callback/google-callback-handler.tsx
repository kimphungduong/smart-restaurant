import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth, useExchangeOAuthCode } from '@/hooks';
import { paths } from '@/routes';

export function GoogleCallbackHandler() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setIsAuthenticated } = useAuth();
  const { mutate: exchangeCode } = useExchangeOAuthCode();

  useEffect(() => {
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

    exchangeCode(
      { variables: { code } },
      {
        onSuccess: () => {
          setIsAuthenticated(true);
          // GuestGuard will automatically redirect
        },
      }
    );
  }, [searchParams, navigate, setIsAuthenticated, exchangeCode]);

  return (
    <div className="flex items-center justify-center h-[50vh]">
      <div className="text-center space-y-4">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
        <p className="text-sm text-muted-foreground">Completing Google login...</p>
      </div>
    </div>
  );
}
