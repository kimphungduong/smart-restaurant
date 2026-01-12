import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';
import { useCart } from '@/providers/cart-context';
import { useTableSession } from '@/providers/table-session-context';
import { useAuth } from '@/hooks/use-auth';

export interface CustomerHeaderProps {
  searchInput?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
  showBack?: boolean;
  title?: string;
}

export function CustomerHeader({ 
  searchInput = '', 
  onSearchChange, 
  showSearch = false,
  showBack = false,
  title,
}: CustomerHeaderProps) {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { session, activeOrder } = useTableSession();
  const { isAuthenticated } = useAuth();
  const tableNumber = session?.tableNumber;
  
  // Debug: Log header state
  console.log('🎯 MenuHeader - Session:', session);
  console.log('🔢 MenuHeader - Table Number:', tableNumber);
  console.log('📦 MenuHeader - Active Order:', activeOrder);
  console.log('📊 MenuHeader - Full Session Data:', JSON.stringify(session, null, 2));

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-[#2c2019]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Left Side: Back Button OR Logo */}
          {showBack ? (
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={handleBack}
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                aria-label="Quay lại"
              >
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <h2 className="text-lg font-bold leading-none text-gray-900 dark:text-white">
                {title || 'Smart Restaurant'}
              </h2>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-3 cursor-pointer" onClick={() => navigate(paths.menu)}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                <span className="material-symbols-outlined text-2xl">restaurant</span>
              </div>
              <div>
                <h2 className="text-lg font-bold leading-none text-gray-900 dark:text-white">Smart Restaurant</h2>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  Mở cửa đến 10:00 PM
                </span>
              </div>
            </div>
          )}

          {/* Desktop Search Bar */}
          {showSearch && onSearchChange && (
            <div className="hidden max-w-md flex-1 md:block">
              <label className="flex h-10 w-full items-center gap-2 rounded-full bg-gray-100 px-4 transition-all focus-within:ring-2 focus-within:ring-primary-orange dark:bg-[#382a22]">
                <span className="material-symbols-outlined text-neutral-400">search</span>
                <input
                  className="w-full border-none bg-transparent p-0 text-sm font-medium text-gray-900 placeholder-neutral-400 focus:ring-0 dark:text-white"
                  placeholder="Tìm món ăn..."
                  type="text"
                  value={searchInput}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
                {searchInput && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                )}
              </label>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-3">
            {tableNumber && (
              <div className="flex items-center gap-2">
                <div className="whitespace-nowrap rounded-full bg-primary-orange/10 px-3 py-1.5 text-xs font-bold text-primary-orange">
                  Bàn {tableNumber}
                </div>
                {activeOrder && (
                  <div className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    Đang phục vụ
                  </div>
                )}
              </div>
            )}

            {/* Account/Login Button - different for authenticated vs guest */}
            {isAuthenticated ? (
              <button
                aria-label="Tài khoản"
                onClick={() => navigate(paths.account.root)}
                className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-neutral-600 transition-colors hover:bg-gray-200 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/20"
              >
                <span className="material-symbols-outlined text-[20px]">person</span>
              </button>
            ) : (
              <button
                aria-label="Đăng nhập"
                onClick={() => navigate(paths.auth.login)}
                className="whitespace-nowrap rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                Đăng nhập
              </button>
            )}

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

      {/* Mobile Search Bar */}
      {showSearch && onSearchChange && (
        <div className="bg-white px-4 py-3 md:hidden dark:bg-[#2c2019]">
          <label className="flex h-10 w-full items-center gap-2 rounded-lg bg-gray-100 px-4 transition-all focus-within:ring-2 focus-within:ring-primary-orange dark:bg-[#382a22]">
            <span className="material-symbols-outlined text-neutral-400">search</span>
            <input
              className="w-full border-none bg-transparent p-0 text-base font-medium text-gray-900 placeholder-neutral-400 focus:ring-0 dark:text-white"
              placeholder="Tìm kiếm..."
              type="text"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchInput && (
              <button
                onClick={() => onSearchChange('')}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </label>
        </div>
      )}
    </>
  );
}

// Export specific alias for compatibility if needed, though we should update consumers
export const MenuHeader = CustomerHeader;
