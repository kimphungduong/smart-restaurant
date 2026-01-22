import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRoleSchema } from '@/api/entities';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

export default function RootRedirect() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(paths.auth.login, { replace: true });
      return;
    }

    // Redirect based on user role
    if (user?.role === UserRoleSchema.Enum.ADMIN) {
      navigate(paths.dashboard.root, { replace: true });
    } else if (user?.role === UserRoleSchema.Enum.WAITER) {
      navigate(paths.staff.waiterOrders, { replace: true });
    } else if (user?.role === UserRoleSchema.Enum.KITCHEN_STAFF) {
      navigate(paths.staff.kitchen, { replace: true });
    } else {
      // Default fallback
      navigate(paths.unauthorized, { replace: true });
    }
  }, [navigate, user, isAuthenticated]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-gray-600">Đang chuyển hướng...</p>
      </div>
    </div>
  );
}
