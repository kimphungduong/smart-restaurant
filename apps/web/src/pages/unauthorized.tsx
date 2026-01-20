import { ShieldX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <ShieldX className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-xl">Không có quyền truy cập</CardTitle>
          <CardDescription>
            Bạn không có quyền truy cập vào trang này. Vui lòng liên hệ quản trị viên nếu bạn nghĩ
            đây là lỗi.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" onClick={handleLoginAgain} className="w-full">
            Đăng nhập lại
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
