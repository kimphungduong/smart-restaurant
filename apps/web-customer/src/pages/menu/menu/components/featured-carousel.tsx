import { useEffect, useState } from 'react';
import { MenuItem } from '@/types/menu.type';

interface FeaturedCarouselProps {
  items: MenuItem[];
  onItemClick: (id: string) => void;
  getItemImage: (item: MenuItem) => string;
}

export function FeaturedCarousel({ items, onItemClick, getItemImage }: FeaturedCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Take only first 5 items
  const featuredItems = items.slice(0, 5);

  // Auto-scroll every 4 seconds
  useEffect(() => {
    if (featuredItems.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredItems.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [featuredItems.length, isHovered]);

  if (featuredItems.length === 0) return null;

  const currentItem = featuredItems[currentIndex];

  return (
    <section
      className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hero Card - Full Width */}
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-100 dark:bg-[#2c2019] dark:ring-gray-800">
        <div className="grid gap-0 md:grid-cols-2">
          {/* Content Side */}
          <div className="order-2 flex flex-col justify-center p-6 md:order-1 md:p-10">
            <span className="mb-2 w-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
              Đề xuất từ Bếp trưởng
            </span>
            <h1 className="mb-3 text-2xl font-black text-neutral-900 transition-colors duration-200 md:text-4xl dark:text-white">
              {currentItem.name}
            </h1>
            <p className="mb-6 text-neutral-500 transition-colors duration-200 dark:text-neutral-400">
              {currentItem.description}
            </p>
            <button
              onClick={() => onItemClick(currentItem.id)}
              disabled={currentItem.status !== 'available'}
              className="w-fit rounded-xl bg-neutral-900 px-6 py-3 font-bold text-white shadow-lg transition-transform hover:scale-105 hover:bg-black active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-gray-100"
            >
              {currentItem.status === 'available'
                ? `Đặt ngay - ${Number(currentItem.price).toLocaleString()}đ`
                : 'Hết món'}
            </button>
          </div>

          {/* Image Side */}
          <div className="order-1 h-48 md:order-2 md:h-auto md:min-h-[300px]">
            <div
              className="h-full w-full bg-cover bg-center transition-all duration-500"
              style={{
                backgroundImage: `url('${getItemImage(currentItem)}')`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Dots Indicator */}
      {featuredItems.length > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {featuredItems.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-6 bg-primary-orange'
                  : 'w-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
