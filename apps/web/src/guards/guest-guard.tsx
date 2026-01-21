import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { UserRoleSchema, type UserRole } from '@/api/entities';
import { LoadingScreen } from '@/components/loading-screen';
import { app } from '@/config';
import { useAuth } from '@/hooks/use-auth';
import { paths } from '@/routes';

interface GuestGuardProps {
  children: ReactNode;
}

const getDefaultPathByRole = (role: UserRole) => {
  switch (role) {
    case UserRoleSchema.Enum.ADMIN:
      return paths.dashboard.root;
    case UserRoleSchema.Enum.WAITER:
      return paths.staff.waiter;
    case UserRoleSchema.Enum.KITCHEN_STAFF:
      return paths.staff.kitchen;
    default:
      return paths.unauthorized;
  }
};

function getRedirectPath(search: string, role?: UserRole) {
  const REDIRECT_QUERY_PARAM_REGEX = new RegExp(`${app.redirectQueryParamName}=([^&]*)`);
  return REDIRECT_QUERY_PARAM_REGEX.exec(search)?.[1] ?? getDefaultPathByRole(role!);
}

export function GuestGuard({ children }: GuestGuardProps) {
  const { search } = useLocation();
  const { isAuthenticated, isInitialized, user } = useAuth();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (isAuthenticated && !user) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    const redirectPath = getRedirectPath(search, user?.role);
    console.log('check role', user);
    console.log(redirectPath);
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
