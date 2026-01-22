import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { checkClientAccessToken, client, loadAccessToken } from '@/api/axios';
import { BaseResponseSchema } from '@/api/common';
import { User } from '@/api/entities';
import { useLogoutWithRefreshToken } from '@/hooks';
import { paths } from '@/routes';

interface AuthContextValues {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: User | null;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  setUser: (user: User | null) => void;
  logout: (options?: { onSuccess?: () => void; onError?: (err: any) => void }) => void;
}

export const AuthContext = createContext<AuthContextValues | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { mutate: logout } = useLogoutWithRefreshToken();

  useEffect(() => {
    loadAccessToken();

    getAccountInfo()
      .then((user) => {
        setUser(user);
        setIsAuthenticated(true);
      })
      .catch(() => setIsAuthenticated(false))
      .finally(() => setIsInitialized(true));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      setUser(await getAccountInfo());
    } catch (err) {
      setUser(null);
      throw err;
    }
  }, []);

  const handleSetIsAuthenticated = useCallback(
    async (value: boolean) => {
      setIsAuthenticated(value);

      if (!value) {
        setUser(null);
        return;
      }

      try {
        await refreshUser();
      } catch {
        setIsAuthenticated(false);
        setUser(null);
      }
    },
    [refreshUser]
  );

  const value = useMemo(
    () => ({
      isAuthenticated,
      isInitialized,
      user,
      setIsAuthenticated: handleSetIsAuthenticated,
      setUser,
      logout: (options?: { onSuccess?: () => void; onError?: (err: unknown) => void }) => {
        // Call server logout; the hook will remove tokens on success too.
        try {
          logout({
            onSuccess: () => {
              setIsAuthenticated(false);
              // Use full navigation to ensure this runs outside Router context
              window.location.assign(paths.auth.login);
              options?.onSuccess?.();
            },
            onError: (err: unknown) => {
              // Ensure local state is cleared even if server logout fails
              setIsAuthenticated(false);
              window.location.assign(paths.auth.login);
              options?.onError?.(err);
            },
          });
        } catch (err: unknown) {
          setIsAuthenticated(false);
          window.location.assign(paths.auth.login);
          options?.onError?.(err);
        }
      },
    }),
    [isAuthenticated, isInitialized, user, handleSetIsAuthenticated, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export async function getAccountInfo(): Promise<User> {
  checkClientAccessToken();

  const response = await client.get('me');
  const validatedResponse = BaseResponseSchema(User).parse(response.data);
  return validatedResponse.data;
}
