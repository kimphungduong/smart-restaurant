import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { UserRoleSchema } from '@/api/dtos/auth';
import { LoadingScreen } from '@/components/loading-screen';
import { app } from '@/config';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

interface WaiterGuardProps {
  children: ReactNode;
}

export function WaiterGuard({ children }: WaiterGuardProps) {
  const { pathname } = useLocation();
  const { isAuthenticated, isInitialized, user } = useAuth();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (isAuthenticated && !user) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate to={`${paths.auth.login}?${app.redirectQueryParamName}=${pathname}`} replace />
    );
  }

  if (user.role !== UserRoleSchema.Enum.ADMIN && user.role !== UserRoleSchema.Enum.WAITER) {
    return <Navigate to={paths.notFound} replace />;
  }

  return <>{children}</>;
}
