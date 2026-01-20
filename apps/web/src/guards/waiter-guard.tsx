import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { LoadingScreen } from '@/components/loading-screen';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

interface WaiterGuardProps {
  children: ReactNode;
}

export function WaiterGuard({ children }: WaiterGuardProps) {
  const { isAuthenticated, isInitialized, user } = useAuth();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={paths.auth.login} replace />;
  }

  if (user.role !== 'ADMIN' && user.role !== 'WAITER') {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
