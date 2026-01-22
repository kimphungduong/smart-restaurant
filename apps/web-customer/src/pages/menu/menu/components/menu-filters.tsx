import { SortOption } from '@/types/menu.type';

interface MenuFiltersProps {
  sortOption: SortOption;
  isChefRecommended: boolean;
  onSortChange: (sort: SortOption) => void;
  onChefRecommendedToggle: () => void;
}

export function MenuFilters({
  sortOption,
  isChefRecommended,
  onSortChange,
  onChefRecommendedToggle,
}: MenuFiltersProps) {
  return (
    <div className="">
      <div className="mx-auto max-w-7xl">
        {/* Sort & Filter Row */}
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Sắp xếp:</span>
            <select
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 focus:border-primary-orange focus:outline-none focus:ring-1 focus:ring-primary-orange dark:border-gray-600 dark:bg-[#382a22] dark:text-neutral-200"
            >
              <option value="default">Mặc định</option>
              <option value="popularity">Phổ biến</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
              <option value="name">Tên A-Z</option>
            </select>
          </div>

          {/* Chef Recommended Toggle */}
          <button
            onClick={onChefRecommendedToggle}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
              isChefRecommended
                ? 'bg-primary-orange text-white'
                : 'bg-gray-100 text-neutral-600 hover:bg-gray-200 dark:bg-white/5 dark:text-neutral-400'
            }`}
          >
            <span className="material-symbols-outlined text-sm">recommend</span>
            Đề xuất từ Bếp trưởng
          </button>
        </div>
      </div>
    </div>
  );
}
