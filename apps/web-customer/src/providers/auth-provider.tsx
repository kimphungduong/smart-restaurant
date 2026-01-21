/* eslint-disable react-hooks/exhaustive-deps */
import { createContext, ReactNode, useEffect, useMemo, useState } from 'react';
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
  refreshUser: () => Promise<void>;
  logout: (options?: { onSuccess?: () => void; onError?: (err: any) => void }) => void;
}

export const AuthContext = createContext<AuthContextValues | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticatedState] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { mutate: logout } = useLogoutWithRefreshToken();

  useEffect(() => {
    loadAccessToken();
    console.log('hahaha');
    getAccountInfo()
      .then((user) => {
        console.log('check 1');
        setUser(user);
        console.log('check2');
        setIsAuthenticatedState(true);
      })
      .catch(() => setIsAuthenticatedState(false))
      .finally(() => setIsInitialized(true));
  }, []);

  console.log('huhuuh');

  const refreshUser = async () => {
    try {
      const userData = await getAccountInfo();
      setUser(userData);
    } catch (error) {
      setUser(null);
      throw error;
    }
  };

  const handleSetIsAuthenticated = (value: boolean) => {
    setIsAuthenticatedState(value);
    if (value) {
      // Automatically refresh user when authenticated
      refreshUser().catch(() => {
        // If refresh fails, set authenticated to false
        setIsAuthenticatedState(false);
      });
    } else {
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({
      isAuthenticated,
      isInitialized,
      user,
      setIsAuthenticated: handleSetIsAuthenticated,
      refreshUser,
      logout: (options?: { onSuccess?: () => void; onError?: (err: unknown) => void }) => {
        // Call server logout; the hook will remove tokens on success too.
        try {
          logout({
            onSuccess: () => {
              setIsAuthenticatedState(false);
              // Use full navigation to ensure this runs outside Router context
              window.location.assign(paths.auth.login);
              options?.onSuccess?.();
            },
            onError: (err: unknown) => {
              // Ensure local state is cleared even if server logout fails
              setIsAuthenticatedState(false);
              window.location.assign(paths.auth.login);
              options?.onError?.(err);
            },
          });
        } catch (err: unknown) {
          setIsAuthenticatedState(false);
          window.location.assign(paths.auth.login);
          options?.onError?.(err);
        }
      },
    }),
    [isAuthenticated, isInitialized, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export async function getAccountInfo(): Promise<User> {
  checkClientAccessToken();

  const response = await client.get('me');
  console.log(response.data);
  console.log('hey check');

  const validatedResponse = BaseResponseSchema(User).parse(response.data);
  console.log('hey check');
  return validatedResponse.data;
}
