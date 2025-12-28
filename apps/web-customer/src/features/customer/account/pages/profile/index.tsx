import { useNavigate } from 'react-router-dom';

export default function CustomerInfoPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-sm" />
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light dark:bg-background-dark shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
          {/* Header */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e6dfdb] bg-white/80 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/90">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="flex size-9 -ml-2 items-center justify-center rounded-full bg-transparent text-[#181411] transition-colors hover:bg-black/5 dark:text-white"
              >
                <span className="material-symbols-outlined text-xl">arrow_back</span>
              </button>
              <h2 className="text-lg font-bold leading-tight text-[#181411] dark:text-white">
                Thông tin cá nhân
              </h2>
            </div>
            <button
              onClick={() => navigate('/customer/menu')} // Fallback close to menu or account root
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </header>

          {/* Content */}
          <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden bg-background-light scroll-smooth dark:bg-background-dark">
            <div className="flex flex-grow flex-col px-6 py-8">
              {/* Avatar */}
              <div className="mb-8 flex flex-col items-center">
                <div className="group relative">
                  <img
                    alt="Avatar"
                    className="size-24 rounded-full border-[4px] border-white object-cover shadow-lg dark:border-white/10"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJGi87nqkhc_QnKdg6RekvTBGxAVoa4fnLJdfDWyr0HTy5XV0w5D3_YNbrz8U8A-khzZU3yooOSTiTck5wPBiCw-9K8QABz36AiqnLpHrTKcHAuUT6GKEreeXL0NuxznPcaj03Z56DtKvDgEAYlAP736P7wau71h5-QBs3IBTQnguPCUam7GMAG99ArfQgvrmvb1Ejdbio1RhgEO2N34sTHQcp5yQFYueiRsMSte4wPm8oenNKidzAiwMdIxzsT5l3Ll_SND1M18c"
                  />
                  <button className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-[3px] border-white bg-primary-orange text-white shadow-md transition-colors hover:bg-orange-600 dark:border-[#23170f]">
                    <span className="material-symbols-outlined text-[14px]">edit</span>
                  </button>
                </div>
              </div>

              {/* Form */}
              <form className="space-y-5">
                <div className="space-y-2">
                  <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Họ và tên
                  </label>
                  <div className="group relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                      person
                    </span>
                    <input
                      className="w-full rounded-[12px] border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                      placeholder="Nhập họ tên của bạn"
                      type="text"
                      defaultValue="Minh Hoàng"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Email
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400">
                      mail
                    </span>
                    <input
                      className="w-full cursor-not-allowed rounded-[12px] border border-gray-200 bg-gray-100 py-3.5 pl-11 pr-10 text-sm font-medium text-gray-500 opacity-70 shadow-inner dark:border-white/10 dark:bg-white/5 dark:text-gray-400"
                      readOnly
                      type="email"
                      defaultValue="hoang.minh@example.com"
                    />
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-[18px] text-green-500">
                      verified
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Số điện thoại
                  </label>
                  <div className="group relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                      call
                    </span>
                    <input
                      className="w-full rounded-[12px] border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                      type="tel"
                      defaultValue="0912 345 678"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Địa chỉ giao hàng
                  </label>
                  <div className="group relative">
                    <span className="material-symbols-outlined absolute left-4 top-4 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                      location_on
                    </span>
                    <textarea
                      className="w-full resize-none rounded-[12px] border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold leading-relaxed text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                      rows={3}
                      defaultValue="Toà nhà Bitexco, số 2 Hải Triều, Bến Nghé, Quận 1, TP. HCM"
                    />
                  </div>
                </div>
              </form>

              {/* Save Button */}
              <div className="mb-4 mt-8">
                <button
                  className="group flex w-full items-center justify-center gap-2 rounded-[12px] bg-primary-orange py-4 text-[15px] font-bold text-white shadow-lg shadow-orange-500/20 transition-all active:scale-[0.98] hover:bg-orange-600"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px] group-hover:animate-pulse">
                    save
                  </span>
                  <span>Lưu thay đổi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
