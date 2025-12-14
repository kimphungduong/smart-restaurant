import { useState } from 'react';

export default function CustomerLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      {/* Main Container */}
      <div className="fixed inset-0 flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        <div className="fixed inset-0 z-0 bg-black/40 backdrop-blur-sm" />

        {/* Mobile Frame */}
        <div className="relative z-10 flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light shadow-2xl dark:bg-background-dark">
          {/* Header */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e6dfdb] bg-white/80 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/90">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                <span className="material-symbols-outlined text-xl">restaurant</span>
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight text-[#181411] dark:text-white">
                  Smart Restaurant
                </h2>
                <p className="text-xs font-medium text-[#8c725f] dark:text-gray-400">Bàn số 12</p>
              </div>
            </div>
            <button className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20">
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </header>

          {/* Content Scrollable */}
          <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto overflow-x-hidden bg-background-light scroll-smooth dark:bg-background-dark">
            <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden">
              <img
                alt="Delicious Food"
                className="h-full w-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5qlg-l6v0eF9dGIlx-28D3sXe6f7d-8bh5J3zKc32apTmc8p1t9YagwBzLst6aDPCVj2UDNnptY0AVO__V0pwut5YLCYJdHUoiPqXUofbuo8TlP9i84sBl2Xez-Q1IFG4YBIq0lBWJvW_7-0kR7dAtrDnTR2RkbdouczLLL7cqQL0DXIjE6wzHJIlPT-vIbyzhhkVcABeHHZor5_0qsZtmf5gwMeV40w8NRIkmu6JRStJKg3A9ZyiSsJfPs0eEnxHcViQkuRvSKY"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background-light via-transparent to-black/10 dark:from-background-dark" />
            </div>

            <div className="relative z-10 flex flex-grow flex-col px-6 pb-8 -mt-6">
              <div className="mb-8">
                <h1 className="mb-2 text-2xl font-bold text-[#181411] dark:text-white">
                  Đăng nhập
                </h1>
                <p className="text-sm leading-relaxed text-[#8c725f] dark:text-gray-400">
                  Chào mừng bạn quay trở lại. <br />
                  Vui lòng nhập thông tin để tiếp tục.
                </p>
              </div>

              <form className="flex flex-col gap-5">
                <div className="space-y-1.5">
                  <label className="ml-1 text-xs font-bold text-[#181411] dark:text-gray-300">
                    Email hoặc Số điện thoại
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                      <span className="material-symbols-outlined text-[20px] text-gray-400">
                        person
                      </span>
                    </div>
                    <input
                      className="block w-full rounded-[12px] border-transparent bg-white py-3.5 pl-11 shadow-sm ring-1 ring-gray-200 transition-all focus:border-primary-orange focus:ring-2 focus:ring-primary-orange sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10 placeholder:text-gray-400"
                      placeholder="Ví dụ: 0912345678"
                      type="text"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="ml-1 text-xs font-bold text-[#181411] dark:text-gray-300">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                      <span className="material-symbols-outlined text-[20px] text-gray-400">
                        lock
                      </span>
                    </div>
                    <input
                      className="block w-full rounded-[12px] border-transparent bg-white py-3.5 pl-11 pr-10 shadow-sm ring-1 ring-gray-200 transition-all focus:border-primary-orange focus:ring-2 focus:ring-primary-orange sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10 placeholder:text-gray-400"
                      placeholder="Nhập mật khẩu"
                      type={showPassword ? 'text' : 'password'}
                    />
                    <button
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-200"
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
                      className="text-xs font-semibold text-primary-orange transition-colors hover:text-orange-700"
                      href="#"
                    >
                      Quên mật khẩu?
                    </a>
                  </div>
                </div>

                <button
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-[12px] bg-primary-orange py-4 text-base font-bold text-white shadow-lg shadow-orange-500/25 transition-all active:scale-[0.98] hover:bg-orange-600"
                  type="button"
                >
                  <span>Đăng nhập</span>
                </button>
              </form>

              <div className="relative py-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-white/10" />
                </div>
                <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                  <span className="bg-background-light px-3 text-gray-400 dark:bg-background-dark">
                    Hoặc tiếp tục với
                  </span>
                </div>
              </div>

              <button className="group flex w-full items-center justify-center gap-3 rounded-[12px] border border-gray-200 bg-white py-3.5 shadow-sm transition-all active:scale-[0.98] hover:bg-gray-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10">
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

              <div className="mt-auto pt-6 pb-2 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Bạn chưa có tài khoản?
                  <a
                    className="ml-1 font-bold text-primary-orange transition-colors hover:text-orange-700"
                    href="#"
                  >
                    Đăng ký ngay
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
