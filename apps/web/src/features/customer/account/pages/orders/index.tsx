import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Mock data for demonstration
const _mockOrders = [
  {
    id: '2938',
    status: 'cooking', // cooking | completed | cancelled
    date: '18:30 • Hôm nay',
    total: 374000,
    items: [
      { name: 'Set bò Wagyu nướng đá', quantity: 1, price: 250000 },
      { name: 'Trà đào cam sả', quantity: 2, price: 90000 },
    ],
    tax: 34000,
  },
  {
    id: '2045',
    status: 'completed',
    date: '12/10/2023',
    total: 420000,
    itemCount: 3,
  },
  {
    id: '1992',
    status: 'cancelled',
    date: '05/10/2023',
    total: 85000,
    itemCount: 1,
  },
];

export default function CustomerOrdersPage() {
  const navigate = useNavigate();
  // Toggle between empty and populated state for demo purposes
  const [hasOrders, setHasOrders] = useState(true);

  return (
    <>
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-sm" />
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] dark:bg-background-dark">
          {/* Header */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e6dfdb] bg-white/90 px-5 py-4 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/95">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="group flex size-10 items-center justify-center rounded-full border border-gray-200 bg-white text-[#181411] shadow-sm transition hover:bg-gray-100 hover:text-primary-orange active:scale-95 dark:border-white/5 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                <span className="material-symbols-outlined text-xl transition-transform group-hover:-translate-x-0.5">
                  arrow_back
                </span>
              </button>
              <div className="flex flex-col">
                <h1 className="text-lg font-bold leading-tight text-[#181411] dark:text-white">
                  {hasOrders ? 'Đơn hàng của bạn' : 'Đơn hàng của tôi'}
                </h1>
                {hasOrders && (
                  <div className="mt-0.5 flex items-center gap-1">
                    <span className="text-xs font-medium text-[#8c725f] dark:text-gray-400">
                      Smart Restaurant
                    </span>
                    <span className="text-[10px] text-gray-300 dark:text-gray-600">•</span>
                    <span className="text-xs font-medium text-[#8c725f] dark:text-gray-400">
                      Bàn 12
                    </span>
                  </div>
                )}
              </div>
            </div>
            {/* Demo Toggle Button (Hidden in production) */}
            <button
              onClick={() => setHasOrders(!hasOrders)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] opacity-50 transition hover:bg-gray-200 hover:opacity-100 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              title="Toggle Empty/Populated State (Demo)"
            >
              <span className="material-symbols-outlined text-xl">
                {hasOrders ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </header>

          {/* Content */}
          <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden bg-[#F8F6F4] scroll-smooth pb-8 dark:bg-[#1A1614]">
            {!hasOrders ? (
              /* Empty State */
              <div className="flex flex-grow flex-col items-center justify-center px-6 text-center">
                <div className="relative mb-6 flex size-32 items-center justify-center rounded-full bg-orange-100 dark:bg-white/5">
                  <span className="material-symbols-outlined text-6xl text-primary-orange/50">
                    receipt_long
                  </span>
                  <div className="absolute -bottom-2 -right-2 flex size-10 items-center justify-center rounded-full border-4 border-background-light bg-white dark:border-background-dark dark:bg-[#23170f]">
                    <span className="material-symbols-outlined text-xl text-gray-400">
                      question_mark
                    </span>
                  </div>
                </div>
                <h3 className="mb-3 text-xl font-bold text-[#181411] dark:text-white">
                  Bạn chưa có đơn hàng nào.
                </h3>
                <p className="mb-8 max-w-[260px] text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                  Hãy khám phá thực đơn đa dạng của chúng tôi và thưởng thức những món ăn tuyệt vời
                  ngay bây giờ!
                </p>
                <button
                  onClick={() => navigate('/customer/menu')} // Replace with actual menu path if different
                  className="group flex w-full max-w-[280px] items-center justify-center gap-2 rounded-[12px] bg-primary-orange px-6 py-3.5 font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-600 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:-translate-y-0.5">
                    restaurant_menu
                  </span>
                  Đặt món ngay bây giờ
                </button>
              </div>
            ) : (
              /* Orders List */
              <div className="flex flex-grow flex-col px-5 py-6">
                <div className="animate-fade-in flex flex-col gap-5">
                  {/* Active Order */}
                  <div className="group relative cursor-pointer overflow-hidden rounded-[20px] border border-gray-100 bg-white p-5 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.05)] transition-all hover:shadow-md dark:border-white/5 dark:bg-white/5">
                    <div className="pointer-events-none absolute -mr-8 -mt-8 right-0 top-0 h-24 w-24 rounded-full bg-orange-500/5 blur-2xl" />
                    <div className="relative z-10 mb-5 flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-primary-orange shadow-sm transition-all duration-300 group-hover:bg-primary-orange group-hover:text-white dark:bg-orange-500/10">
                          <span className="material-symbols-outlined text-2xl">skillet</span>
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-[#181411] dark:text-white">
                            Đơn hàng #2938
                          </h4>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] text-gray-400">
                              schedule
                            </span>
                            <p className="text-xs font-medium text-gray-500">18:30 • Hôm nay</p>
                          </div>
                        </div>
                      </div>
                      <span className="rounded-lg border border-orange-200 bg-orange-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-orange-600 dark:border-orange-500/20 dark:bg-orange-500/20 dark:text-orange-400">
                        Đang nấu
                      </span>
                    </div>
                    <div className="my-4 border-t border-dashed border-gray-200 dark:border-white/10" />
                    <ul className="relative z-10 mb-5 space-y-3 text-sm text-gray-700 dark:text-gray-200">
                      <li className="group/item flex items-start justify-between">
                        <div className="flex gap-3">
                          <span className="h-fit w-6 shrink-0 rounded-md bg-orange-50 py-0.5 text-center text-xs font-bold text-primary-orange dark:bg-orange-500/10">
                            1x
                          </span>
                          <span className="font-medium leading-relaxed">Set bò Wagyu nướng đá</span>
                        </div>
                        <span className="shrink-0 font-bold text-[#181411] dark:text-white">
                          250.000đ
                        </span>
                      </li>
                      <li className="group/item flex items-start justify-between">
                        <div className="flex gap-3">
                          <span className="h-fit w-6 shrink-0 rounded-md bg-orange-50 py-0.5 text-center text-xs font-bold text-primary-orange dark:bg-orange-500/10">
                            2x
                          </span>
                          <span className="font-medium leading-relaxed">Trà đào cam sả</span>
                        </div>
                        <span className="shrink-0 font-bold text-[#181411] dark:text-white">
                          90.000đ
                        </span>
                      </li>
                      <li className="flex items-center justify-between pt-1 text-xs text-gray-400">
                        <span className="pl-9 italic">Thuế & Phí dịch vụ (8%)</span>
                        <span>34.000đ</span>
                      </li>
                    </ul>
                    <div className="relative z-10 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-white/5">
                      <span className="text-sm font-semibold text-gray-500">Tổng thanh toán</span>
                      <span className="text-xl font-bold text-primary-orange">374.000đ</span>
                    </div>
                  </div>

                  {/* Completed Order */}
                  <div className="cursor-pointer rounded-[20px] border border-gray-100 bg-white p-5 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.05)] transition-colors hover:bg-gray-50 dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/[0.07]">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400">
                          <span className="material-symbols-outlined text-2xl">receipt_long</span>
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-[#181411] dark:text-white">
                            Đơn hàng #2045
                          </h4>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] text-gray-400">
                              calendar_today
                            </span>
                            <p className="text-xs font-medium text-gray-500">12/10/2023</p>
                          </div>
                        </div>
                      </div>
                      <span className="rounded-lg border border-green-200 bg-green-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-green-700 dark:border-green-500/20 dark:bg-green-500/20 dark:text-green-400">
                        Hoàn tất
                      </span>
                    </div>
                    <div className="my-4 border-t border-dashed border-gray-200 dark:border-white/10" />
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        3 món ăn
                      </span>
                      <span className="text-base font-bold text-[#181411] dark:text-white">
                        420.000đ
                      </span>
                    </div>
                    <button className="w-full rounded-xl border border-gray-200 bg-[#F8F6F4] py-3 text-sm font-bold text-gray-700 transition-all hover:border-primary-orange/30 hover:text-primary-orange dark:border-white/10 dark:bg-white/5 dark:text-white">
                      Xem chi tiết
                    </button>
                  </div>

                  {/* Cancelled Order */}
                  <div className="cursor-pointer rounded-[20px] border border-gray-100 bg-white p-5 opacity-75 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.05)] grayscale-[0.2] transition-opacity hover:opacity-100 dark:border-white/5 dark:bg-white/5">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-white/10">
                          <span className="material-symbols-outlined text-2xl">cancel</span>
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-[#181411] dark:text-white">
                            Đơn hàng #1992
                          </h4>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] text-gray-400">
                              calendar_today
                            </span>
                            <p className="text-xs font-medium text-gray-500">05/10/2023</p>
                          </div>
                        </div>
                      </div>
                      <span className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-gray-600 dark:border-white/10 dark:bg-white/10 dark:text-gray-400">
                        Đã hủy
                      </span>
                    </div>
                    <div className="my-4 border-t border-dashed border-gray-200 dark:border-white/10" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        1 món ăn
                      </span>
                      <span className="text-base font-bold text-gray-400 line-through">
                        85.000đ
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-8 pb-4 text-center">
                  <button className="mx-auto flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary-orange dark:hover:bg-white/5">
                    <span>Xem tất cả lịch sử</span>
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
