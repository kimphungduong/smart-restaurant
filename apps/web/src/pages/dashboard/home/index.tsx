export default function DashboardPage() {
  return (
    <div className="p-4 md:p-8 scroll-smooth">
      <div className="mx-auto max-w-[1200px] flex flex-col gap-6">
        {/* Page Title */}
        <div className="flex flex-col gap-1">
          <h1 className="text-[#181411] text-3xl font-black leading-tight tracking-[-0.033em]">
            Tổng quan
          </h1>
          <p className="text-[#8c725f] text-base font-normal">
            Chào mừng đến với Smart Restaurant Admin Panel
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 border border-[#e6e2de] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-blue-600 text-2xl">
                  shopping_bag
                </span>
              </div>
              <div>
                <p className="text-[#8c725f] text-sm">Đơn hàng hôm nay</p>
                <p className="text-[#181411] text-2xl font-bold">24</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#e6e2de] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-green-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-green-600 text-2xl">payments</span>
              </div>
              <div>
                <p className="text-[#8c725f] text-sm">Doanh thu hôm nay</p>
                <p className="text-[#181411] text-2xl font-bold">3.5M</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#e6e2de] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-orange-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-orange-600 text-2xl">
                  restaurant_menu
                </span>
              </div>
              <div>
                <p className="text-[#8c725f] text-sm">Món ăn</p>
                <p className="text-[#181411] text-2xl font-bold">48</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#e6e2de] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-purple-600 text-2xl">
                  table_restaurant
                </span>
              </div>
              <div>
                <p className="text-[#8c725f] text-sm">Bàn đang hoạt động</p>
                <p className="text-[#181411] text-2xl font-bold">12</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 border border-[#e6e2de] shadow-sm">
          <h2 className="text-[#181411] text-lg font-bold mb-4">Truy cập nhanh</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/menu"
              className="flex items-center gap-4 p-4 rounded-xl border border-[#e6e2de] hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="size-12 rounded-xl bg-orange-100 group-hover:bg-orange-200 flex items-center justify-center transition-colors">
                <span className="material-symbols-outlined text-orange-600 text-2xl">
                  restaurant_menu
                </span>
              </div>
              <div>
                <p className="text-[#181411] font-bold">Quản lý Thực đơn</p>
                <p className="text-[#8c725f] text-sm">Danh mục & Món ăn</p>
              </div>
            </a>

            <a
              href="/admin/tables"
              className="flex items-center gap-4 p-4 rounded-xl border border-[#e6e2de] hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="size-12 rounded-xl bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center transition-colors">
                <span className="material-symbols-outlined text-blue-600 text-2xl">qr_code_2</span>
              </div>
              <div>
                <p className="text-[#181411] font-bold">Quản lý Bàn & QR</p>
                <p className="text-[#8c725f] text-sm">Bàn, Khu vực & Mã QR</p>
              </div>
            </a>

            <a
              href="/admin/orders"
              className="flex items-center gap-4 p-4 rounded-xl border border-[#e6e2de] hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="size-12 rounded-xl bg-green-100 group-hover:bg-green-200 flex items-center justify-center transition-colors">
                <span className="material-symbols-outlined text-green-600 text-2xl">
                  shopping_bag
                </span>
              </div>
              <div>
                <p className="text-[#181411] font-bold">Đơn hàng</p>
                <p className="text-[#8c725f] text-sm">Xem & xử lý đơn hàng</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
