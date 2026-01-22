import { MenuItem } from '@/types/menu.type';

interface MenuItemCardProps {
  item: MenuItem;
  onItemClick: (id: string) => void;
  getItemImage: (item: MenuItem) => string;
}

export function MenuItemCard({ item, onItemClick, getItemImage }: MenuItemCardProps) {
  const isAvailable = item.status === 'available';

  return (
    <div
      onClick={() => onItemClick(item.id)}
      className={`group flex cursor-pointer flex-row items-center gap-3 overflow-hidden rounded-xl bg-white p-3 shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-md dark:bg-[#2c2019] dark:ring-gray-800 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0 ${
        !isAvailable ? 'opacity-60' : ''
      }`}
    >
      {/* Image - Left on Mobile, Top on Desktop */}
      <div className="relative size-24 shrink-0 overflow-hidden rounded-lg sm:size-auto sm:aspect-[4/3] sm:w-full sm:rounded-none">
        <img
          src={getItemImage(item)}
          alt={item.name}
          className={`h-full w-full object-cover transition-transform duration-500 ${
            isAvailable ? 'group-hover:scale-110' : 'grayscale'
          }`}
        />
        {/* Badges */}
        {item.isChefRecommended && isAvailable && (
          <span className="absolute left-1 top-1 rounded bg-primary-orange px-1.5 py-0.5 text-[10px] font-bold text-white sm:left-3 sm:top-3">
            Đề xuất
          </span>
        )}
        {item.status === 'sold_out' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded bg-gray-800 px-2 py-1 text-xs font-bold text-white">
              Hết món
            </span>
          </div>
        )}
      </div>

      {/* Info - Right on Mobile, Bottom on Desktop */}
      <div className="flex flex-1 flex-col justify-between py-0.5 sm:p-4">
        <div>
          {/* Name & Time row for Desktop */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
            <h4 className="font-bold text-neutral-900 line-clamp-1 dark:text-white sm:text-base">
              {item.name}
            </h4>
            {item.prepTimeMinutes && (
              <span className="hidden items-center gap-0.5 text-xs text-neutral-500 dark:text-neutral-400 sm:flex">
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                {item.prepTimeMinutes}p
              </span>
            )}
          </div>

          {/* Description */}
          <p className="mt-1 text-sm text-neutral-500 line-clamp-1 dark:text-neutral-400 sm:line-clamp-2">
            {item.description}
          </p>

          {/* Mobile Meta Info - Hidden on Desktop */}
          <div className="mt-1 flex items-center gap-1 text-xs text-neutral-400 sm:hidden">
            {item.prepTimeMinutes && (
              <span className="flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                {item.prepTimeMinutes}p
              </span>
            )}
            {item.category?.name && <span>• {item.category.name}</span>}
            <span className="text-primary-orange">• Xem thêm</span>
          </div>
        </div>

        {/* Price & Add Button */}
        <div className="mt-2 flex items-center justify-between sm:mt-4">
          <span className="text-lg font-black text-primary-orange">
            {Number(item.price).toLocaleString()}đ
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onItemClick(item.id);
            }}
            disabled={!isAvailable}
            className="flex size-8 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30 transition-transform hover:bg-orange-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:size-9"
          >
            <span className="material-symbols-outlined text-[18px] sm:text-[20px]">
              {isAvailable ? 'add' : 'block'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
