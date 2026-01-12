import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';
import { useAuth } from '@/hooks';
import { useTableSession } from '@/providers/table-session-context';
import { useCart } from '@/providers/cart-context';
import { useGetMyTransactions, type Transaction, type PaymentStatus } from '@/api/transaction.api';

type ExpandedSection = 'orders' | 'profile' | 'transactions' | 'language' | null;

// Transaction helpers
function formatDateTime(dateStr: string) {
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day}/${month}, ${hours}:${minutes}`;
}

function formatAmount(amount: number) {
  return amount.toLocaleString('vi-VN') + 'đ';
}

function getStatusBadge(status: PaymentStatus) {
  switch (status) {
    case 'SUCCESS':
      return { text: 'Thành công', bgClass: 'bg-green-100', textClass: 'text-green-700' };
    case 'FAILED':
      return { text: 'Thất bại', bgClass: 'bg-red-100', textClass: 'text-red-600' };
    case 'PENDING':
      return { text: 'Đang xử lý', bgClass: 'bg-yellow-100', textClass: 'text-yellow-700' };
    case 'CANCELLED':
      return { text: 'Đã huỷ', bgClass: 'bg-gray-100', textClass: 'text-gray-600' };
    default:
      return { text: status, bgClass: 'bg-gray-100', textClass: 'text-gray-600' };
  }
}

export default function CustomerProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { session } = useTableSession();
  const { totalItems } = useCart();
  const tableNumber = session?.tableNumber;
  
  const [expandedSection, setExpandedSection] = useState<ExpandedSection>(null);

  // Fetch transactions
  const { data: transactionsData, isLoading: transactionsLoading } = useGetMyTransactions({ 
    query: { page: 1, limit: 10 } 
  });
  
  const transactions = useMemo(() => {
    if (!transactionsData?.data?.data) return [];
    return transactionsData.data.data;
  }, [transactionsData]);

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

  const toggleSection = (section: ExpandedSection) => {
    setExpandedSection(prev => prev === section ? null : section);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-[#2c2019]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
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
          <div className="flex shrink-0 items-center gap-3">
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

        {/* Expandable Menu Sections */}
        <div className="space-y-3">
          
          {/* Đơn hàng của tôi */}
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button
              onClick={() => toggleSection('orders')}
              className="group flex w-full items-center p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-orange-50 text-primary-orange dark:bg-gray-700">
                <span className="material-symbols-outlined text-2xl">receipt_long</span>
              </div>
              <div className="ml-4 flex-1 text-left">
                <div className="font-bold text-gray-900 dark:text-white">Đơn hàng của tôi</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Đơn hàng đang xử lý & lịch sử</div>
              </div>
              <span className={`material-symbols-outlined text-gray-400 transition-transform ${expandedSection === 'orders' ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>
            {expandedSection === 'orders' && (
              <div className="border-t border-gray-100 p-4 dark:border-gray-700">
                <div className="text-center py-8 text-gray-400">
                  <span className="material-symbols-outlined text-4xl mb-2">receipt_long</span>
                  <p className="text-sm">Chưa có đơn hàng nào</p>
                </div>
                <button 
                  onClick={() => navigate(paths.account.orders)}
                  className="mt-2 w-full rounded-lg bg-gray-100 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                >
                  Xem tất cả đơn hàng →
                </button>
              </div>
            )}
          </div>

          {/* Thông tin cá nhân */}
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button
              onClick={() => toggleSection('profile')}
              className="group flex w-full items-center p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-purple-50 text-purple-500 dark:bg-gray-700">
                <span className="material-symbols-outlined text-2xl">person</span>
              </div>
              <div className="ml-4 flex-1 text-left">
                <div className="font-bold text-gray-900 dark:text-white">Thông tin cá nhân</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Chỉnh sửa thông tin tài khoản</div>
              </div>
              <span className={`material-symbols-outlined text-gray-400 transition-transform ${expandedSection === 'profile' ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>
            {expandedSection === 'profile' && (
              <div className="border-t border-gray-100 p-4 dark:border-gray-700">
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700">
                    <span className="text-sm text-gray-500">Họ tên</span>
                    <span className="font-medium text-gray-900 dark:text-white">{user?.fullName || 'Chưa cập nhật'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700">
                    <span className="text-sm text-gray-500">Email</span>
                    <span className="font-medium text-gray-900 dark:text-white">{user?.email || 'Chưa cập nhật'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-500">Số điện thoại</span>
                    <span className="font-medium text-gray-900 dark:text-white">{user?.phone || 'Chưa cập nhật'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => navigate(paths.account.profile)}
                  className="mt-4 w-full rounded-lg bg-purple-100 py-2 text-sm font-medium text-purple-600 hover:bg-purple-200"
                >
                  Chỉnh sửa thông tin →
                </button>
              </div>
            )}
          </div>

          {/* Lịch sử giao dịch */}
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button
              onClick={() => toggleSection('transactions')}
              className="group flex w-full items-center p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-500 dark:bg-gray-700">
                <span className="material-symbols-outlined text-2xl">history</span>
              </div>
              <div className="ml-4 flex-1 text-left">
                <div className="font-bold text-gray-900 dark:text-white">Lịch sử giao dịch</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Xem lại thanh toán & hóa đơn</div>
              </div>
              <span className={`material-symbols-outlined text-gray-400 transition-transform ${expandedSection === 'transactions' ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>
            {expandedSection === 'transactions' && (
              <div className="border-t border-gray-100 p-4 dark:border-gray-700">
                {transactionsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <span className="material-symbols-outlined text-4xl mb-2">receipt</span>
                    <p className="text-sm">Chưa có giao dịch nào</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {transactions.slice(0, 5).map((tx) => {
                      const statusBadge = getStatusBadge(tx.status);
                      return (
                        <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700 last:border-0">
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {tx.description || 'Thanh toán'}
                            </div>
                            <div className="text-xs text-gray-400">{formatDateTime(tx.createdAt)}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-gray-900 dark:text-white">-{formatAmount(tx.amount)}</div>
                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${statusBadge.bgClass} ${statusBadge.textClass}`}>
                              {statusBadge.text}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <button 
                  onClick={() => navigate(paths.account.transactions)}
                  className="mt-4 w-full rounded-lg bg-blue-100 py-2 text-sm font-medium text-blue-600 hover:bg-blue-200"
                >
                  Xem tất cả giao dịch →
                </button>
              </div>
            )}
          </div>

          {/* Chọn ngôn ngữ */}
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button
              onClick={() => toggleSection('language')}
              className="group flex w-full items-center p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-gray-700">
                <span className="material-symbols-outlined text-2xl">language</span>
              </div>
              <div className="ml-4 flex-1 text-left">
                <div className="font-bold text-gray-900 dark:text-white">Chọn ngôn ngữ</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Tiếng Việt</div>
              </div>
              <span className={`material-symbols-outlined text-gray-400 transition-transform ${expandedSection === 'language' ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>
            {expandedSection === 'language' && (
              <div className="border-t border-gray-100 p-4 dark:border-gray-700">
                <div className="space-y-2">
                  <button className="flex w-full items-center justify-between rounded-lg bg-teal-50 p-3 text-left dark:bg-teal-900/20">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">🇻🇳</span>
                      <span className="font-medium text-gray-900 dark:text-white">Tiếng Việt</span>
                    </div>
                    <span className="material-symbols-outlined text-teal-600">check_circle</span>
                  </button>
                  <button className="flex w-full items-center justify-between rounded-lg p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">🇬🇧</span>
                      <span className="font-medium text-gray-600 dark:text-gray-300">English</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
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
