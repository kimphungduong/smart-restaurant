import { Outlet, useNavigate } from 'react-router-dom';

export function AuthLayout() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-white via-orange-50/20 to-orange-50/50 font-display dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/90 px-4 py-4 backdrop-blur-xl dark:border-white/5 dark:bg-gray-900/90 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg shadow-orange-500/30">
              <span className="material-symbols-outlined text-xl font-semibold">restaurant</span>
            </div>
            <div>
              <h2 className="text-sm font-bold leading-tight text-[#181411] dark:text-white sm:text-base">
                Smart Restaurant
              </h2>
              <p className="text-xs font-medium text-[#8c725f] dark:text-gray-400">Bàn số 12</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-[#181411] transition-all hover:bg-gray-200 active:scale-95 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex min-h-[calc(100vh-73px)] w-full items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
