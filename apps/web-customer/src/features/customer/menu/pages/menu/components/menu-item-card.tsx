import { MenuItem } from '../../../types';

interface MenuItemCardProps {
  item: MenuItem;
  onItemClick: (id: string) => void;
  getItemImage: (item: MenuItem) => string;
}

export function MenuItemCard({ item, onItemClick, getItemImage }: MenuItemCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sold_out':
        return (
          <span className="absolute left-3 top-3 rounded-md bg-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm">
            Hết món
          </span>
        );
      case 'unavailable':
        return (
          <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm">
            Không có
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-md dark:bg-[#2c2019] dark:ring-gray-800 ${
        item.status !== 'available' ? 'opacity-75' : ''
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <div
          className={`h-full w-full bg-cover bg-center transition-transform duration-500 ${
            item.status === 'available' ? 'group-hover:scale-110' : 'grayscale'
          }`}
          style={{
            backgroundImage: `url('${getItemImage(item)}')`,
          }}
        />
        <button className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-neutral-400 backdrop-blur-sm transition-colors hover:text-red-500">
          <span className="material-symbols-outlined text-[20px]">favorite</span>
        </button>
        {item.isChefRecommended && item.status === 'available' && (
          <div className="absolute left-3 top-3 rounded-md bg-primary-orange px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm">
            Đề xuất
          </div>
        )}
        {getStatusBadge(item.status)}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-start justify-between">
          <h4 className="line-clamp-1 font-bold text-neutral-900 dark:text-white">{item.name}</h4>
          {item.prepTimeMinutes && (
            <span className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {item.prepTimeMinutes}p
            </span>
          )}
        </div>
        <p className="mb-4 line-clamp-2 text-sm text-neutral-500 dark:text-neutral-400">
          {item.description}
        </p>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-lg font-black text-neutral-900 dark:text-white">
            {Number(item.price).toLocaleString()}đ
          </span>
          <button
            onClick={() => onItemClick(item.id)}
            disabled={item.status !== 'available'}
            className="flex size-9 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30 transition-transform hover:bg-orange-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary-orange"
          >
            <span className="material-symbols-outlined text-[20px]">
              {item.status === 'available' ? 'add' : 'block'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
