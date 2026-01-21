import { ShieldX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks';
import { paths } from '@/routes';

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLoginAgain = () => {
    logout({
      onSuccess: () => {
        navigate(paths.auth.login);
      },
      onError: () => {
        // Even if logout fails, still navigate to login
        navigate(paths.auth.login);
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-red-50 via-white to-red-100">
      <div className="text-center max-w-lg mx-auto p-10 bg-white rounded-2xl shadow-2xl border border-red-100">
        <div className="mb-8 animate-pulse">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-linear-to-br from-red-100 to-red-200 shadow-lg">
            <ShieldX className="h-12 w-12 text-red-600" />
          </div>
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-4 bg-linear-to-r from-red-600 to-red-800 bg-clip-text">
          403
        </h1>
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">Không có quyền truy cập</h2>
        <p className="text-gray-600 mb-10 leading-relaxed text-lg">
          Xin lỗi, bạn không có quyền truy cập vào trang này. Vui lòng liên hệ quản trị viên nếu bạn
          nghĩ đây là lỗi.
        </p>
        <div className="space-y-4">
          <Button
            size="lg"
            className="bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-10 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={handleLoginAgain}
          >
            Đăng nhập lại
          </Button>
          <p className="text-sm text-gray-500 mt-4">Hoặc quay lại trang chủ</p>
        </div>
      </div>
    </div>
  );
}
