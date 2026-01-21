import { useNavigate } from 'react-router-dom';
import { paths } from '@/routes';
import { MenuItem } from '../types';

interface RelatedItemsProps {
  items: MenuItem[];
}

export function RelatedItems({ items }: RelatedItemsProps) {
  const navigate = useNavigate();

  if (items.length === 0) return null;

  return (
    <div className="border-t border-gray-100 py-8 dark:border-gray-800">
      <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Món liên quan</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(`${paths.menu}/${item.id}`)}
            className="group overflow-hidden rounded-xl border border-gray-100 bg-white text-left transition-all hover:border-primary-orange/30 hover:shadow-lg dark:border-gray-800 dark:bg-gray-800"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src={item.primaryPhoto || item.imageUrl || 'https://placehold.co/400x300'}
                alt={item.name}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
            </div>
            <div className="p-3">
              <h3 className="text-sm font-semibold text-gray-900 line-clamp-1 dark:text-white">
                {item.name}
              </h3>
              <p className="mt-1 text-sm font-bold text-primary-orange">
                {Number(item.price).toLocaleString()}đ
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
