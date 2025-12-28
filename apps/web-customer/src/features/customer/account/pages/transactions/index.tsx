import { useNavigate } from 'react-router-dom';

export default function CustomerTransactionsPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-sm" />
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light dark:bg-background-dark shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
          {/* Header */}
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#e6dfdb] bg-white/90 px-5 py-4 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/90">
            <button
              onClick={() => navigate(-1)}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 active:scale-95 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              <span className="material-symbols-outlined text-xl">arrow_back</span>
            </button>
            <h2 className="flex-1 truncate text-lg font-bold leading-tight text-[#181411] dark:text-white">
              Lịch sử giao dịch
            </h2>
          </header>

          {/* Content */}
          <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden scroll-smooth pb-8">
            <div className="sticky top-0 z-10 bg-background-light/95 px-5 pb-2 pt-4 backdrop-blur-sm dark:bg-background-dark/95">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
                <button className="whitespace-nowrap rounded-[12px] bg-primary-orange px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary-orange/20 transition-transform active:scale-95">
                  Tất cả
                </button>
                <button className="whitespace-nowrap rounded-[12px] border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/50 hover:text-primary-orange active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                  Thành công
                </button>
                <button className="whitespace-nowrap rounded-[12px] border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/50 hover:text-primary-orange active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                  Thất bại
                </button>
                <button className="whitespace-nowrap flex items-center gap-1.5 rounded-[12px] border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/50 hover:text-primary-orange active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                  <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                  Thời gian
                </button>
              </div>
            </div>

            <div className="mt-2 space-y-3 px-5">
              {/* Month Header */}
              <div className="mb-1 px-1 text-xs font-bold uppercase tracking-wider text-[#8c725f] dark:text-gray-400">
                Tháng 10, 2023
              </div>

              {/* Transaction Item 1 */}
              <div className="group cursor-pointer rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/40 hover:shadow-md dark:border-white/5 dark:bg-white/5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-orange-50 text-primary-orange dark:bg-orange-900/20">
                      <span className="material-symbols-outlined">receipt_long</span>
                    </div>
                    <div className="min-w-0">
                      <div className="mb-0.5 truncate text-sm font-bold leading-snug text-[#181411] dark:text-white">
                        Thanh toán đơn hàng
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        24 thg 10, 19:30
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-[8px] bg-green-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    Thành công
                  </span>
                </div>
                <div className="pl-[52px]">
                  <div className="flex items-end justify-between border-t border-gray-100 pt-3 dark:border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <span className="material-symbols-outlined text-[16px]">credit_card</span>
                      Visa •••• 4242
                    </div>
                    <div className="text-base font-bold text-[#181411] transition-colors group-hover:text-primary-orange dark:text-white">
                      -350.000đ
                    </div>
                  </div>
                </div>
              </div>

              {/* Month Header */}
              <div className="mb-1 mt-5 px-1 text-xs font-bold uppercase tracking-wider text-[#8c725f] dark:text-gray-400">
                Tháng 9, 2023
              </div>

              {/* Transaction Item 2 */}
              <div className="group cursor-pointer rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-red-200 hover:shadow-md dark:border-white/5 dark:bg-white/5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-red-50 text-red-500 dark:bg-red-900/20">
                      <span className="material-symbols-outlined">error_outline</span>
                    </div>
                    <div className="min-w-0">
                      <div className="mb-0.5 truncate text-sm font-bold leading-snug text-[#181411] dark:text-white">
                        Thanh toán đơn hàng
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        28 thg 9, 20:45
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-[8px] bg-red-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-red-600 dark:bg-red-900/30 dark:text-red-400">
                    Thất bại
                  </span>
                </div>
                <div className="pl-[52px]">
                  <div className="flex items-end justify-between border-t border-gray-100 pt-3 dark:border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <span className="material-symbols-outlined text-[16px]">credit_card</span>
                      Thẻ ATM
                    </div>
                    <div className="text-base font-bold text-gray-400 line-through decoration-red-500/50">
                      420.000đ
                    </div>
                  </div>
                </div>
              </div>

              {/* Transaction Item 3 */}
              <div className="group cursor-pointer rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/40 hover:shadow-md dark:border-white/5 dark:bg-white/5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-blue-50 text-blue-500 dark:bg-blue-900/20">
                      <span className="material-symbols-outlined">payments</span>
                    </div>
                    <div className="min-w-0">
                      <div className="mb-0.5 truncate text-sm font-bold leading-snug text-[#181411] dark:text-white">
                        Thanh toán tiền mặt
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        15 thg 9, 12:30
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-[8px] bg-green-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    Thành công
                  </span>
                </div>
                <div className="pl-[52px]">
                  <div className="flex items-end justify-between border-t border-gray-100 pt-3 dark:border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      Tại quầy
                    </div>
                    <div className="text-base font-bold text-[#181411] transition-colors group-hover:text-primary-orange dark:text-white">
                      -155.000đ
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4 mt-8 px-5 text-center">
              <p className="mx-auto max-w-[250px] text-[11px] leading-relaxed text-gray-400 dark:text-gray-600">
                Bạn đã xem hết lịch sử giao dịch trong 6 tháng gần nhất.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
