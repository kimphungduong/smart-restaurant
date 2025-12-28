import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function PaymentProcessingPage() {
  const navigate = useNavigate();

  // Simulate payment processing delay then redirect (e.g., to tracking or success page)
  useEffect(() => {
    const timer = setTimeout(() => {
      // For now, let's go back to tracking as a success state placeholder
      // In a real app, this would likely go to a "Payment Success" or update the order status
      navigate(paths.order.tracking);
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <>
      <div className="flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background-light p-4 font-display dark:bg-background-dark">
        {/* Background Elements */}
        <div className="pointer-events-none absolute inset-0 z-0 opacity-40">
          <div className="absolute left-0 top-0 h-1/2 w-full bg-gradient-to-b from-orange-100/50 to-transparent dark:from-primary-orange/10" />
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange-200/30 blur-3xl dark:bg-primary-orange/10" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-100/40 blur-3xl dark:bg-orange-900/10" />
        </div>

        {/* Card Container */}
        <div className="relative z-10 flex w-full max-w-[360px] flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:border-gray-800 dark:bg-[#1a202c]">
          {/* Header */}
          <header className="flex items-center justify-center border-b border-dashed border-gray-200 bg-white/60 px-6 py-5 backdrop-blur-sm dark:border-gray-800 dark:bg-black/20">
            <div className="flex items-center gap-2.5 text-[#111318] dark:text-white">
              <div className="flex size-8 items-center justify-center rounded-full border border-orange-100 bg-orange-50 text-primary-orange dark:border-orange-500/20 dark:bg-orange-500/20">
                <span className="material-symbols-outlined text-[18px]">restaurant</span>
              </div>
              <h2 className="text-sm font-bold leading-tight tracking-wide uppercase text-gray-800 dark:text-gray-100">
                Smart Restaurant
              </h2>
            </div>
          </header>

          {/* Main Content */}
          <div className="flex flex-1 flex-col items-center justify-center px-6 pb-8 pt-10">
            {/* Loading Spinner */}
            <div className="relative mb-8">
              <div className="size-24 rounded-full border-[6px] border-orange-50 dark:border-gray-700/50" />
              <div className="animate-spin-slow absolute left-0 top-0 size-24 rounded-full border-[6px] border-primary-orange border-b-transparent border-r-transparent" />
              <div className="absolute inset-0 flex items-center justify-center text-primary-orange">
                <span className="material-symbols-outlined animate-pulse text-4xl">
                  credit_card
                </span>
              </div>
            </div>

            <h2 className="mb-3 text-center text-xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white">
              Đang xử lý thanh toán...
            </h2>
            <p className="max-w-[280px] text-center text-[13px] font-medium leading-relaxed text-gray-500 dark:text-gray-400">
              Vui lòng không đóng cửa sổ này hoặc tải lại trang. Chúng tôi đang xác minh thông tin
              của bạn một cách an toàn.
            </p>
          </div>

          {/* Order Details */}
          <div className="px-5 pb-6">
            <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-50 p-5 dark:border-gray-700/50 dark:bg-gray-800/40">
              <div className="flex items-center justify-between border-b border-dashed border-gray-200 pb-3 dark:border-gray-700/50">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Tổng thanh toán
                </span>
                <span className="text-lg font-bold text-gray-900 dark:text-white">560.000 ₫</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Phương thức
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-9 items-center justify-center rounded border border-gray-200 bg-white shadow-sm dark:border-gray-600 dark:bg-gray-700">
                    <span className="text-[9px] font-black italic tracking-tighter text-[#1A1F71] dark:text-white">
                      VISA
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    •••• 4242
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Security Badge */}
          <div className="flex flex-col items-center px-8 pb-8 pt-2">
            <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-emerald-600 shadow-sm dark:border-emerald-900/30 dark:bg-emerald-900/20 dark:text-emerald-400">
              <span className="material-symbols-outlined filled text-[16px]">lock</span>
              <span className="text-[11px] font-bold tracking-wide uppercase">
                Mã hóa SSL 256-bit
              </span>
            </div>
            {/* Progress Bar */}
            <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-primary-orange" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 hidden text-xs font-medium text-gray-400 opacity-80 sm:block">
          <p>Smart Restaurant • Hệ thống đặt món Web</p>
        </div>
      </div>
    </>
  );
}
