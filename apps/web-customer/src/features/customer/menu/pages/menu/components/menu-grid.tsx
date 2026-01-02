import { forwardRef } from 'react';
import { MenuItem } from '../../../types';
import { MenuItemCard } from './menu-item-card';

interface MenuGridProps {
  title: string;
  items: MenuItem[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  onItemClick: (id: string) => void;
  // This ref is for the load more trigger
  getItemImage: (item: MenuItem) => string;
}

export const MenuGrid = forwardRef<HTMLDivElement, MenuGridProps>(
  ({ title, items, loading, loadingMore, hasMore, onItemClick, getItemImage }, ref) => {
    return (
      <section>
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">{title}</h3>
        </div>

        {items.length === 0 && !loading ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
              <span className="material-symbols-outlined text-4xl text-neutral-400">
                restaurant_menu
              </span>
            </div>
            <p className="mb-2 text-lg font-medium text-neutral-900 dark:text-white">
              Không tìm thấy món nào
            </p>
            <p className="text-neutral-500 dark:text-neutral-400">
              Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onItemClick={onItemClick}
                getItemImage={getItemImage}
              />
            ))}
          </div>
        )}

        {/* Infinite scroll trigger */}
        <div ref={ref} className="flex justify-center py-8">
          {loadingMore && (
            <div className="flex items-center gap-2 text-neutral-500">
              <div className="size-5 animate-spin rounded-full border-2 border-primary-orange border-t-transparent"></div>
              <span className="text-sm">Đang tải thêm...</span>
            </div>
          )}
          {!hasMore && items.length > 0 && (
            <p className="text-sm text-neutral-400">Đã hiển thị tất cả món</p>
          )}
        </div>
      </section>
    );
  }
);

MenuGrid.displayName = 'MenuGrid';
