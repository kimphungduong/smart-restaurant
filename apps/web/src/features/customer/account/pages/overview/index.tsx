import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function CustomerProfilePage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-sm" />
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] dark:bg-background-dark">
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
            <button
              onClick={() => navigate(-1)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </header>

          <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden scroll-smooth pb-8">
            <div className="flex flex-grow flex-col px-6 py-4">
              {/* Profile Card */}
              <div className="mb-6 flex items-center gap-4 rounded-[12px] border border-gray-100 bg-white p-4 shadow-sm dark:border-white/5 dark:bg-white/5">
                <div className="relative">
                  <img
                    alt="Avatar"
                    className="size-14 rounded-full border-2 border-white object-cover shadow-sm dark:border-white/10"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJGi87nqkhc_QnKdg6RekvTBGxAVoa4fnLJdfDWyr0HTy5XV0w5D3_YNbrz8U8A-khzZU3yooOSTiTck5wPBiCw-9K8QABz36AiqnLpHrTKcHAuUT6GKEreeXL0NuxznPcaj03Z56DtKvDgEAYlAP736P7wau71h5-QBs3IBTQnguPCUam7GMAG99ArfQgvrmvb1Ejdbio1RhgEO2N34sTHQcp5yQFYueiRsMSte4wPm8oenNKidzAiwMdIxzsT5l3Ll_SND1M18c"
                  />
                  <div className="absolute bottom-0 right-0 size-3.5 rounded-full border-2 border-white bg-green-500 dark:border-[#23170f]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold leading-tight text-[#181411] dark:text-white">
                    Minh Hoàng
                  </h3>
                  <p className="mb-1 text-sm text-[#8c725f] dark:text-gray-400">
                    hoang.minh@example.com
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-orange/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-orange">
                    <span className="material-symbols-outlined text-[12px]">verified</span>
                    Thành viên Vàng
                  </span>
                </div>
              </div>

              {/* Menu Links */}
              <div className="flex-1 space-y-4">
                <button
                  onClick={() => navigate(paths.account.orders)}
                  className="group flex w-full items-center rounded-[12px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/30 active:scale-[0.99] dark:border-white/5 dark:bg-white/5"
                >
                  <div className="flex size-10 items-center justify-center rounded-[10px] bg-orange-50 text-primary-orange transition-colors group-hover:bg-primary-orange group-hover:text-white dark:bg-white/10">
                    <span className="material-symbols-outlined text-[22px]">receipt_long</span>
                  </div>
                  <div className="ml-4 flex-1 text-left">
                    <div className="font-bold text-[#181411] dark:text-white">Đơn hàng của tôi</div>
                    <div className="text-xs text-[#8c725f] dark:text-gray-400">
                      Đơn hàng đang xử lý & lịch sử
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-primary-orange">
                    chevron_right
                  </span>
                </button>

                <a
                  className="group flex w-full items-center rounded-[12px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/30 active:scale-[0.99] dark:border-white/5 dark:bg-white/5"
                  href="#"
                  onClick={e => {
                    e.preventDefault();
                    navigate(paths.account.profile);
                  }}
                >
                  <div className="flex size-10 items-center justify-center rounded-[10px] bg-purple-50 text-purple-500 transition-colors group-hover:bg-purple-500 group-hover:text-white dark:bg-white/10">
                    <span className="material-symbols-outlined text-[22px]">person</span>
                  </div>
                  <div className="ml-4 flex-1 text-left">
                    <div className="font-bold text-[#181411] dark:text-white">
                      Thông tin cá nhân
                    </div>
                    <div className="text-xs text-[#8c725f] dark:text-gray-400">
                      Chỉnh sửa thông tin tài khoản
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-purple-500">
                    chevron_right
                  </span>
                </a>

                <a
                  className="group flex w-full items-center rounded-[12px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/30 active:scale-[0.99] dark:border-white/5 dark:bg-white/5"
                  href="#"
                  onClick={e => {
                    e.preventDefault();
                    navigate(paths.account.transactions);
                  }}
                >
                  <div className="flex size-10 items-center justify-center rounded-[10px] bg-blue-50 text-blue-500 transition-colors group-hover:bg-blue-500 group-hover:text-white dark:bg-white/10">
                    <span className="material-symbols-outlined text-[22px]">history</span>
                  </div>
                  <div className="ml-4 flex-1 text-left">
                    <div className="font-bold text-[#181411] dark:text-white">
                      Lịch sử giao dịch
                    </div>
                    <div className="text-xs text-[#8c725f] dark:text-gray-400">
                      Xem lại thanh toán & hóa đơn
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-blue-500">
                    chevron_right
                  </span>
                </a>

                <button
                  onClick={() => navigate(paths.account.language)}
                  className="group flex w-full items-center rounded-[12px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/30 active:scale-[0.99] dark:border-white/5 dark:bg-white/5"
                >
                  <div className="flex size-10 items-center justify-center rounded-[10px] bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-white/10">
                    <span className="material-symbols-outlined text-[22px]">language</span>
                  </div>
                  <div className="ml-4 flex-1 text-left">
                    <div className="font-bold text-[#181411] dark:text-white">Chọn ngôn ngữ</div>
                    <div className="text-xs text-[#8c725f] dark:text-gray-400">Tiếng Việt</div>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-teal-600">
                    chevron_right
                  </span>
                </button>
              </div>

              {/* Logout Button */}
              <div className="mt-8">
                <button
                  onClick={() => navigate(paths.auth.login)}
                  className="group flex w-full items-center justify-center gap-2 rounded-[12px] border border-gray-200 bg-transparent py-3.5 text-sm font-bold text-[#8c725f] transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-white/10 dark:text-gray-400 dark:hover:bg-red-900/10"
                >
                  <span className="material-symbols-outlined transition-transform group-hover:scale-110">
                    logout
                  </span>
                  Đăng xuất
                </button>
                <p className="mt-6 text-center text-[10px] text-gray-400 opacity-60">
                  Smart Restaurant App v2.1.0
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
