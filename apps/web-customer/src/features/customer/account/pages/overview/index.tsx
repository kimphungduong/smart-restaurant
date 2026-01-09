import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';
import { useAuth } from '@/hooks';
import { useTableSession } from '@/providers/table-session-context';
import { useCart } from '@/providers/cart-context';

export default function CustomerProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { session } = useTableSession();
  const { totalItems } = useCart();
  const tableNumber = session?.tableNumber;

  const getAvatarSrc = () => {
    if (user?.avatar) return user.avatar;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=f97316&color=fff&size=128`;
  };

  const handleLogout = () => {
    logout({
      onSuccess: () => {
        navigate(paths.auth.login);
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
      {/* Header - Consistent with other pages */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-[#2c2019]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Left Side: Logo */}
          <div className="flex min-w-0 items-center gap-3 cursor-pointer" onClick={() => navigate(paths.menu)}>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
              <span className="material-symbols-outlined text-2xl">restaurant</span>
            </div>
            <div>
              <h2 className="text-lg font-bold leading-none text-gray-900 dark:text-white">Smart Restaurant</h2>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {tableNumber ? `Bàn số ${tableNumber}` : 'Mở cửa đến 10:00 PM'}
              </span>
            </div>
          </div>

          {/* Right Side: Actions */}
          <div className="flex shrink-0 items-center gap-3">
            {tableNumber && (
              <div className="hidden whitespace-nowrap rounded-full bg-primary-orange/10 px-3 py-1.5 text-xs font-bold text-primary-orange sm:block">
                Bàn {tableNumber}
              </div>
            )}

            <button
              aria-label="Tài khoản"
              className="flex size-10 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">person</span>
            </button>
            <button
              aria-label="Giỏ hàng"
              className="relative flex size-10 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30 transition-transform active:scale-95"
              onClick={() => navigate(paths.order.cart)}
            >
              <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-2xl p-4 pb-24 sm:p-6 lg:p-8">
        {/* Profile Card */}
        <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-start dark:border-gray-700 dark:bg-gray-800">
          <div className="relative">
            <img
              alt="Avatar"
              className="size-20 rounded-full border-4 border-white object-cover shadow-lg sm:size-24 dark:border-gray-700"
              src={getAvatarSrc()}
            />
            <div className="absolute bottom-1 right-1 size-4 rounded-full border-2 border-white bg-green-500 dark:border-gray-700" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
              {user?.fullName || 'Khách'}
            </h3>
            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
              {user?.email || 'Chưa có email'}
            </p>
            {user?.phone && (
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                📞 {user.phone}
              </p>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-orange/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-orange">
              <span className="material-symbols-outlined text-[14px]">verified</span>
              Thành viên Vàng
            </span>
          </div>
        </div>

        {/* Menu Links - Grid on desktop */}
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            onClick={() => navigate(paths.account.orders)}
            className="group flex items-center rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/30 hover:shadow-md active:scale-[0.99] dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-orange-50 text-primary-orange transition-colors group-hover:bg-primary-orange group-hover:text-white dark:bg-gray-700">
              <span className="material-symbols-outlined text-2xl">receipt_long</span>
            </div>
            <div className="ml-4 flex-1 text-left">
              <div className="font-bold text-gray-900 dark:text-white">Đơn hàng của tôi</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Đơn hàng đang xử lý & lịch sử
              </div>
            </div>
            <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-primary-orange">
              chevron_right
            </span>
          </button>

          <button
            onClick={() => navigate(paths.account.profile)}
            className="group flex items-center rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-purple-300 hover:shadow-md active:scale-[0.99] dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-purple-50 text-purple-500 transition-colors group-hover:bg-purple-500 group-hover:text-white dark:bg-gray-700">
              <span className="material-symbols-outlined text-2xl">person</span>
            </div>
            <div className="ml-4 flex-1 text-left">
              <div className="font-bold text-gray-900 dark:text-white">Thông tin cá nhân</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Chỉnh sửa thông tin tài khoản
              </div>
            </div>
            <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-purple-500">
              chevron_right
            </span>
          </button>

          <button
            onClick={() => navigate(paths.account.transactions)}
            className="group flex items-center rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-blue-300 hover:shadow-md active:scale-[0.99] dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-500 transition-colors group-hover:bg-blue-500 group-hover:text-white dark:bg-gray-700">
              <span className="material-symbols-outlined text-2xl">history</span>
            </div>
            <div className="ml-4 flex-1 text-left">
              <div className="font-bold text-gray-900 dark:text-white">Lịch sử giao dịch</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Xem lại thanh toán & hóa đơn
              </div>
            </div>
            <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-blue-500">
              chevron_right
            </span>
          </button>

          <button
            onClick={() => navigate(paths.account.language)}
            className="group flex items-center rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-teal-300 hover:shadow-md active:scale-[0.99] dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-gray-700">
              <span className="material-symbols-outlined text-2xl">language</span>
            </div>
            <div className="ml-4 flex-1 text-left">
              <div className="font-bold text-gray-900 dark:text-white">Chọn ngôn ngữ</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Tiếng Việt</div>
            </div>
            <span className="material-symbols-outlined text-gray-300 transition-colors group-hover:text-teal-600">
              chevron_right
            </span>
          </button>
        </div>

        {/* Logout Button */}
        <div className="mt-8">
          <button
            onClick={handleLogout}
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-4 text-sm font-bold text-gray-500 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-red-900/10"
          >
            <span className="material-symbols-outlined transition-transform group-hover:scale-110">
              logout
            </span>
            Đăng xuất
          </button>
          <p className="mt-6 text-center text-xs text-gray-400">
            Smart Restaurant App v2.1.0
          </p>
        </div>
      </main>
    </div>
  );
}
