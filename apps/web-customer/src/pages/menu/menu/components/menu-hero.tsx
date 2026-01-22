import { MenuItem } from '@/types/menu.type';

interface MenuHeroProps {
  featuredItem: MenuItem | null;
  onItemClick: (id: string) => void;
  // Helper to resolve image
  getItemImage: (item: MenuItem) => string;
}

export function MenuHero({ featuredItem, onItemClick, getItemImage }: MenuHeroProps) {
  if (!featuredItem) return null;

  return (
    <section className="mb-8 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-[#2c2019] dark:ring-gray-800">
      <div className="grid gap-0 md:grid-cols-2">
        <div className="order-2 flex flex-col justify-center p-6 md:order-1 md:p-10">
          <span className="mb-2 w-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
            Đề xuất từ Bếp trưởng
          </span>
          <h1 className="mb-3 text-2xl font-black text-neutral-900 transition-colors duration-200 md:text-4xl dark:text-white">
            {featuredItem.name}
          </h1>
          <p className="mb-6 text-neutral-500 transition-colors duration-200 dark:text-neutral-400">
            {featuredItem.description}
          </p>
          <button
            onClick={() => onItemClick(featuredItem.id)}
            disabled={featuredItem.status !== 'available'}
            className="w-fit rounded-xl bg-neutral-900 px-6 py-3 font-bold text-white shadow-lg transition-transform hover:scale-105 hover:bg-black active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-gray-100"
          >
            {featuredItem.status === 'available'
              ? `Đặt ngay - ${Number(featuredItem.price).toLocaleString()}đ`
              : 'Hết món'}
          </button>
        </div>
        <div className="order-1 h-48 md:order-2 md:h-auto">
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url('${getItemImage(featuredItem)}')`,
            }}
          />
        </div>
      </div>
    </section>
  );
}
