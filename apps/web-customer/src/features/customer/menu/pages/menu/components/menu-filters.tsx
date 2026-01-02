import { Category, SortOption } from '../../../types';

interface MenuFiltersProps {
  categories: Category[];
  selectedCategoryId: string;
  sortOption: SortOption;
  isChefRecommended: boolean;
  onCategoryChange: (id: string) => void;
  onSortChange: (sort: SortOption) => void;
  onChefRecommendedToggle: () => void;
}

export function MenuFilters({
  categories,
  selectedCategoryId,
  sortOption,
  isChefRecommended,
  onCategoryChange,
  onSortChange,
  onChefRecommendedToggle,
}: MenuFiltersProps) {
  return (
    <div className="sticky top-[65px] z-40 border-b border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#2c2019]">
      <div className="mx-auto max-w-7xl">
        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto px-4 py-2 scroll-smooth no-scrollbar sm:gap-4 md:justify-center">
          <button
            onClick={() => onCategoryChange('')}
            className={`flex shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition-all ${
              !selectedCategoryId
                ? 'bg-primary-orange text-white shadow-lg shadow-orange-500/20'
                : 'bg-gray-100 text-neutral-600 hover:bg-gray-200 dark:bg-white/5 dark:text-neutral-400'
            }`}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`flex shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-all ${
                selectedCategoryId === cat.id
                  ? 'bg-primary-orange text-white shadow-lg shadow-orange-500/20'
                  : 'bg-gray-100 text-neutral-600 hover:bg-gray-200 dark:bg-white/5 dark:text-neutral-400'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Sort & Filter Row */}
        <div className="flex items-center justify-between gap-3 border-t border-gray-100 px-4 py-2 dark:border-gray-700">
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
