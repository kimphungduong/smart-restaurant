import { ArrowRight, LogIn, UtensilsCrossed, X } from 'lucide-react';
import { motion } from 'motion/react';

interface WelcomeScreenProps {
  tableNumber?: string;
  onLogin: () => void;
  onGoogleLogin: () => void;
  onContinueAsGuest: () => void;
  onClose?: () => void;
}

export function WelcomeScreen({
  tableNumber = '12',
  onLogin,
  onGoogleLogin,
  onContinueAsGuest,
  onClose,
}: WelcomeScreenProps) {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-gray-200 dark:bg-gray-800 overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')",
      }}
    >
      {/* Backdrop blur */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[-1]" />

      {/* Mobile Frame */}
      <div className="relative flex h-[800px] w-full max-w-[375px] flex-col bg-[#f8f7f5] dark:bg-[#23170f] rounded-[32px] overflow-hidden border-[8px] border-white/20 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#e6dfdb] dark:border-white/10 px-5 py-4 bg-white/80 dark:bg-[#23170f]/90 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-full bg-[#f97316]/10 flex items-center justify-center text-[#f97316]">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[#181411] dark:text-white text-sm font-bold leading-tight">
                Smart Restaurant
              </h2>
              <p className="text-xs text-[#8c725f] dark:text-gray-400 font-medium">
                Bàn số {tableNumber}
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] dark:bg-white/10 text-[#181411] dark:text-white transition hover:bg-gray-200 dark:hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col bg-[#f8f7f5] dark:bg-[#23170f] scroll-smooth">
          {/* Hero Image */}
          <div className="relative w-full aspect-[4/3] overflow-hidden">
            <img
              alt="Delicious Food"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5qlg-l6v0eF9dGIlx-28D3sXe6f7d-8bh5J3zKc32apTmc8p1t9YagwBzLst6aDPCVj2UDNnptY0AVO__V0pwut5YLCYJdHUoiPqXUofbuo8TlP9i84sBl2Xez-Q1IFG4YBIq0lBWJvW_7-0kR7dAtrDnTR2RkbdouczLLL7cqQL0DXIjE6wzHJIlPT-vIbyzhhkVcABeHHZor5_0qsZtmf5gwMeV40w8NRIkmu6JRStJKg3A9ZyiSsJfPs0eEnxHcViQkuRvSKY"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#f8f7f5] dark:from-[#23170f] via-transparent to-black/10" />
          </div>

          {/* Main Content */}
          <div className="px-6 pb-8 -mt-10 relative z-10 flex flex-col flex-grow">
            {/* Welcome Section */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 200,
                  damping: 15,
                }}
                className="inline-flex items-center justify-center p-3 rounded-full bg-white dark:bg-white/10 shadow-lg mb-5 transform -translate-y-2"
              >
                <span className="material-symbols-outlined text-3xl text-[#f97316]">
                  waving_hand
                </span>
              </motion.div>
              <h1 className="text-2xl font-bold text-[#181411] dark:text-white mb-3">
                Xin chào quý khách!
              </h1>
              <p className="text-sm text-[#8c725f] dark:text-gray-400 leading-relaxed px-2">
                Chào mừng đến với Smart Restaurant. <br />
                Vui lòng chọn cách thức truy cập để bắt đầu.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-4 mt-auto">
              <div className="space-y-3">
                {/* Member Login Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onLogin}
                  className="w-full py-4 rounded-[12px] bg-[#f97316] text-white font-bold text-base shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-600 flex items-center justify-center gap-2 group"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Đăng nhập thành viên</span>
                </motion.button>

                {/* Google Login Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onGoogleLogin}
                  className="w-full py-3.5 rounded-[12px] bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center gap-3 transition-all hover:bg-gray-50 dark:hover:bg-white/10 shadow-sm group"
                >
                  <svg
                    className="w-5 h-5 group-hover:scale-110 transition-transform"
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
                  <span className="font-bold text-[#181411] dark:text-white text-sm">
                    Đăng nhập bằng Google
                  </span>
                </motion.button>
              </div>

              {/* Divider */}
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-white/10" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                  <span className="px-3 bg-[#f8f7f5] dark:bg-[#23170f] text-gray-400">Hoặc</span>
                </div>
              </div>

              {/* Continue as Guest */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onContinueAsGuest}
                className="w-full py-3.5 rounded-[12px] border-2 border-dashed border-gray-300 dark:border-white/20 text-gray-600 dark:text-gray-300 font-bold text-sm hover:border-[#f97316] hover:text-[#f97316] dark:hover:border-[#f97316] dark:hover:text-[#f97316] transition-all flex items-center justify-center gap-2 bg-transparent"
              >
                <span>Tiếp tục không đăng nhập</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Terms and Privacy */}
            <p className="text-[11px] text-center text-gray-400 mt-6 leading-tight">
              Bằng việc tiếp tục, bạn đồng ý với{' '}
              <a
                href="#"
                className="font-semibold text-[#8c725f] dark:text-gray-300 hover:text-[#f97316] transition-colors"
              >
                Điều khoản dịch vụ
              </a>{' '}
              &amp;{' '}
              <a
                href="#"
                className="font-semibold text-[#8c725f] dark:text-gray-300 hover:text-[#f97316] transition-colors"
              >
                Chính sách bảo mật
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
