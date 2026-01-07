import { MenuItem } from '../types';

interface ImageGalleryProps {
  item: MenuItem;
  images: string[];
  activeImageIndex: number;
  onImageSelect: (index: number) => void;
}

export function ImageGallery({ item, images, activeImageIndex, onImageSelect }: ImageGalleryProps) {
  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
        <img
          src={images[activeImageIndex]}
          alt={item.name}
          className="h-full w-full object-cover"
        />
        
        {/* Status Overlay */}
        {item.status !== 'available' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-lg bg-red-500 px-4 py-2 text-base font-bold text-white">
              {item.status === 'sold_out' ? 'Hết món' : 'Không có sẵn'}
            </span>
          </div>
        )}

        {/* Favorite Button */}
        <button className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/90 text-red-500 shadow-lg backdrop-blur transition-all hover:bg-white hover:scale-110">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
        </button>

        {/* Chef Recommended Badge */}
        {item.isChefRecommended && (
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-primary-orange px-3 py-1.5 text-sm font-bold text-white shadow-md">
            <span className="material-symbols-outlined text-base">recommend</span>
            Đề xuất
          </div>
        )}
      </div>

      {/* Thumbnail Gallery */}
      <div className="grid grid-cols-5 gap-2">
        {images.map((img, idx) => (
          <button
            key={idx}
            onClick={() => onImageSelect(idx)}
            className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
              idx === activeImageIndex
                ? 'border-primary-orange ring-2 ring-primary-orange/20'
                : 'border-gray-200 opacity-60 hover:opacity-100 dark:border-gray-700'
            }`}
          >
            <img src={img} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
