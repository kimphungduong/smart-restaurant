import { Home, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { paths } from '@/features/customer';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Page title="404 - Not Found">
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 px-4 dark:from-gray-900 dark:to-gray-950">
        <div className="w-full max-w-md text-center">
          {/* 404 Animation */}
          <div className="relative mb-8">
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="h-48 w-48 animate-ping rounded-full bg-primary/20"
                style={{ animationDuration: '3s' }}
              />
            </div>
            <div className="relative flex items-center justify-center">
              <Search
                className="absolute h-24 w-24 animate-bounce text-primary/30"
                style={{ animationDuration: '2s' }}
              />
              <h1 className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-orange-500 to-red-500 animate-gradient">
                404
              </h1>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-4 mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Ối! Không tìm thấy trang 🍽️
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Có vẻ như trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              Đừng lo! Hãy quay lại trang chủ hoặc khám phá thực đơn ngon lành của chúng tôi.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto font-semibold"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Quay lại
            </Button>
            <Button
              onClick={() => navigate(paths.menu)}
              size="lg"
              className="w-full sm:w-auto font-semibold bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
            >
              <Home className="h-5 w-5 mr-2" />
              Về trang chủ
            </Button>
          </div>

          {/* Decorative Elements */}
          <div className="mt-12 flex justify-center gap-2 text-4xl opacity-20">
            <span
              className="animate-bounce"
              style={{ animationDelay: '0s', animationDuration: '1.5s' }}
            >
              🍕
            </span>
            <span
              className="animate-bounce"
              style={{ animationDelay: '0.2s', animationDuration: '1.5s' }}
            >
              🍔
            </span>
            <span
              className="animate-bounce"
              style={{ animationDelay: '0.4s', animationDuration: '1.5s' }}
            >
              🍜
            </span>
            <span
              className="animate-bounce"
              style={{ animationDelay: '0.6s', animationDuration: '1.5s' }}
            >
              🍰
            </span>
          </div>
        </div>

        {/* Background decoration */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-orange-300/20 blur-3xl dark:bg-orange-500/10" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl dark:bg-primary/10" />
        </div>
      </div>
    </Page>
  );
}
