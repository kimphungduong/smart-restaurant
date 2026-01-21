import { Category } from '@/types/menu.type';

interface CategoryTabsProps {
  categories: Category[];
  selectedCategoryId: string;
  onCategoryChange: (id: string) => void;
}

export function CategoryTabs({
  categories,
  selectedCategoryId,
  onCategoryChange,
}: CategoryTabsProps) {
  return (
    <div className="sticky top-[65px] z-40 border-b border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#2c2019]">
      <div className="mx-auto max-w-7xl">
        <div className="flex gap-2 overflow-x-auto px-4 py-3 scroll-smooth no-scrollbar sm:gap-4 md:justify-center">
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
      </div>
    </div>
  );
}
