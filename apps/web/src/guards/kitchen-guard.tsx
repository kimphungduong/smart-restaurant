import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { LoadingScreen } from '@/components/loading-screen';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

interface KitchenGuardProps {
  children: ReactNode;
}

export function KitchenGuard({ children }: KitchenGuardProps) {
  const { isAuthenticated, isInitialized, user } = useAuth();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={paths.auth.login} replace />;
  }

  if (user.role !== 'ADMIN' && user.role !== 'KITCHEN_STAFF') {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
