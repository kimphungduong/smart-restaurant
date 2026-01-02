import { MenuItem } from '../../../types';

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
      className={`group flex cursor-pointer gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-md dark:bg-[#2c2019] dark:ring-gray-800 ${
        !isAvailable ? 'opacity-60' : ''
      }`}
    >
      {/* Image - Left */}
      <div className="relative size-24 shrink-0 overflow-hidden rounded-lg sm:size-28" style={{ minHeight: '96px' }}>
        <img
          src={getItemImage(item)}
          alt={item.name}
          className={`h-full w-full object-cover transition-transform duration-300 ${
            isAvailable ? 'group-hover:scale-110' : 'grayscale'
          }`}
        />
        {/* Badges */}
        {item.isChefRecommended && isAvailable && (
          <span className="absolute left-1 top-1 rounded bg-primary-orange px-1.5 py-0.5 text-[10px] font-bold text-white">
            Đề xuất
          </span>
        )}
        {item.status === 'sold_out' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded bg-gray-800 px-2 py-1 text-xs font-bold text-white">Hết món</span>
          </div>
        )}
      </div>

      {/* Info - Right */}
      <div className="flex flex-1 flex-col justify-between py-0.5">
        <div>
          {/* Name */}
          <h4 className="font-bold text-neutral-900 line-clamp-1 dark:text-white">{item.name}</h4>
          
          {/* Description */}
          <p className="mt-1 text-sm text-neutral-500 line-clamp-2 dark:text-neutral-400">
            {item.description}
          </p>

          {/* Meta info */}
          <div className="mt-1 flex items-center gap-2 text-xs text-neutral-400">
            {item.prepTimeMinutes && (
              <span className="flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                {item.prepTimeMinutes}p
              </span>
            )}
            {item.category?.name && (
              <span>• {item.category.name}</span>
            )}
          </div>
        </div>

        {/* Price & Add Button */}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-black text-primary-orange">
            {Number(item.price).toLocaleString()}đ
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onItemClick(item.id);
            }}
            disabled={!isAvailable}
            className="flex size-8 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30 transition-transform hover:bg-orange-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isAvailable ? 'add' : 'block'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
