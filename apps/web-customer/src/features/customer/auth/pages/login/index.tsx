import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function CustomerLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // TODO: Implement login logic

    setIsLoading(false);
  };

  const handleGoogleLogin = async () => {
    // TODO: Implement Google OAuth login
  };

  const handleClose = () => {
    // TODO: Implement close/navigation logic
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
          {/* Hero Image */}
          <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-xl sm:rounded-3xl">
            <img
              alt="Delicious Food"
              className="h-full w-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5qlg-l6v0eF9dGIlx-28D3sXe6f7d-8bh5J3zKc32apTmc8p1t9YagwBzLst6aDPCVj2UDNnptY0AVO__V0pwut5YLCYJdHUoiPqXUofbuo8TlP9i84sBl2Xez-Q1IFG4YBIq0lBWJvW_7-0kR7dAtrDnTR2RkbdouczLLL7cqQL0DXIjE6wzHJIlPT-vIbyzhhkVcABeHHZor5_0qsZtmf5gwMeV40w8NRIkmu6JRStJKg3A9ZyiSsJfPs0eEnxHcViQkuRvSKY"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h1 className="mb-1 text-3xl font-bold drop-shadow-lg sm:text-4xl">Xin chào!</h1>
              <p className="text-sm drop-shadow-md sm:text-base">
                Chào mừng bạn quay trở lại. Đăng nhập để tiếp tục trải nghiệm.
              </p>
            </div>
          </div>

          {/* Login Card */}
          <div className="rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800 sm:rounded-3xl sm:p-8">
            {/* Login Form */}
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label className="ml-1 text-xs font-bold uppercase tracking-wide text-[#181411] dark:text-gray-300">
                  Email hoặc Số điện thoại
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <span className="material-symbols-outlined text-[20px] text-gray-400">
                      person
                    </span>
                  </div>
                  <input
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="block w-full rounded-xl border-0 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-200 transition-all placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-inset focus:ring-orange-500 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:focus:bg-gray-700 dark:focus:ring-orange-400"
                    placeholder="Ví dụ: 0912345678"
                    type="text"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-xs font-bold uppercase tracking-wide text-[#181411] dark:text-gray-300">
                  Mật khẩu
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <span className="material-symbols-outlined text-[20px] text-gray-400">
                      lock
                    </span>
                  </div>
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full rounded-xl border-0 bg-gray-50 py-3.5 pl-12 pr-12 text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-200 transition-all placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-inset focus:ring-orange-500 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:focus:bg-gray-700 dark:focus:ring-orange-400"
                    placeholder="Nhập mật khẩu"
                    type={showPassword ? 'text' : 'password'}
                    required
                  />
                  <button
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 transition-colors hover:text-gray-600 active:scale-95 dark:hover:text-gray-300"
                    onClick={() => setShowPassword(!showPassword)}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility' : 'visibility_off'}
                    </span>
                  </button>
                </div>
                <div className="flex justify-end pt-1">
                  <a
                    className="text-xs font-semibold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
                    href="#"
                  >
                    Quên mật khẩu?
                  </a>
                </div>
              </div>

              <button
                disabled={isLoading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-base font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:shadow-orange-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">login</span>
                    <span>Đăng nhập</span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative py-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-700" />
              </div>
              <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                <span className="bg-white px-4 text-gray-400 dark:bg-gray-800">
                  Hoặc tiếp tục với
                </span>
              </div>
            </div>

            {/* Google Login Button */}
            <button
              onClick={handleGoogleLogin}
              type="button"
              className="group flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white py-3.5 shadow-sm transition-all hover:bg-gray-50 hover:shadow-md active:scale-[0.98] dark:border-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600"
            >
              <svg
                className="h-5 w-5 transition-transform group-hover:scale-110"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span className="text-sm font-bold text-[#181411] dark:text-white">
                Đăng nhập bằng Google
              </span>
            </button>

            {/* Sign Up Link */}
            <div className="pt-6 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Bạn chưa có tài khoản?{' '}
                <Link
                  className="font-bold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
                  to={paths.auth.register}
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
