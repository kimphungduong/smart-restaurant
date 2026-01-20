import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-white via-orange-50/20 to-orange-50/50 font-display dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Main Content */}
      <main className="flex min-h-[calc(100vh-73px)] w-full items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
