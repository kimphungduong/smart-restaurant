import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ItemDetailModal({ isOpen, onClose }: ItemDetailModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-inter md:p-8">
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex h-[850px] max-h-[90vh] w-full max-w-[400px] flex-col overflow-hidden rounded-xl bg-background-light shadow-2xl ring-1 ring-black/5 dark:bg-background-dark">
        <div className="no-scrollbar relative flex-1 overflow-y-auto bg-background-light pb-36 dark:bg-background-dark">
          {/* Header Image */}
          <div className="group relative h-72 w-full">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCQ2VoiPOkpiGip5U3YbYV8HrJN6VeI1zRcmU9lNQWzOMX7dQTkMax-S7oiHzLUVbA9km9iP0_RKridz8qrwCqNPoBxprw4pzF5Eb_SksY1wiuuW9AO0gs0GTx7jnab3MF5wiyyq3ehc-MUi3mAeKTS5rLO6Ob2gd10NnmxBqNxqz37Wg5nJkhkoKAybOUfe-TtoioONRk4j5BcRUt1p3UNz6V166GZb1J9tWyy8SWvyhhwI09PzgnCgk7GMcOugLfShDQ3BchtUXE")',
              }}
            />
            <div className="absolute top-0 left-0 h-24 w-full bg-gradient-to-b from-black/50 to-transparent" />
            <button
              className="absolute top-4 right-4 flex items-center justify-center rounded-full bg-white/20 p-2 text-white backdrop-blur-md transition-colors hover:bg-white/30"
              onClick={onClose}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                close
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-8 px-5 py-6">
            {/* Title & Info */}
            <div className="flex flex-col gap-3 border-b border-gray-200 pb-6 dark:border-white/10">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold leading-tight text-[#181411] dark:text-white">
                  Signature Tonkotsu Ramen
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex text-primary-orange">
                  <span className="material-symbols-outlined fill-1 text-sm">star</span>
                  <span className="material-symbols-outlined fill-1 text-sm">star</span>
                  <span className="material-symbols-outlined fill-1 text-sm">star</span>
                  <span className="material-symbols-outlined fill-1 text-sm">star</span>
                  <span className="material-symbols-outlined fill-1 text-sm">star_half</span>
                </div>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  4.8 (124 reviews)
                </span>
              </div>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-xl font-bold text-primary-orange">$14.50</span>
                <div className="flex gap-2">
                  <div className="flex h-6 items-center justify-center rounded-full bg-orange-100 px-3 dark:bg-orange-900/30">
                    <span className="text-xs font-bold uppercase tracking-wide text-primary-orange">
                      Popular
                    </span>
                  </div>
                  <div className="flex h-6 items-center justify-center rounded-full bg-red-100 px-3 dark:bg-red-900/30">
                    <span className="text-xs font-bold uppercase tracking-wide text-red-600 dark:text-red-400">
                      Spicy
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#666666] dark:text-gray-400">
                Rich pork broth simmered for 24 hours, served with tender chashu pork, marinated
                soft-boiled egg, bamboo shoots, wood ear mushrooms, and scallions.
              </p>
            </div>

            {/* Noodle Firmness */}
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-between">
                <h3 className="text-lg font-bold text-[#181411] dark:text-white">
                  Noodle Firmness
                </h3>
                <span className="rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  Required
                </span>
              </div>
              <div className="flex flex-col gap-3">
                <label className="group relative cursor-pointer">
                  <input className="peer sr-only" defaultChecked name="firmness" type="radio" />
                  <div className="flex items-center justify-between rounded-[12px] border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-primary-orange/50 peer-checked:border-primary-orange peer-checked:bg-orange-50/50 peer-checked:shadow-md peer-checked:ring-1 peer-checked:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:peer-checked:bg-primary-orange/10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-gray-300 transition-all peer-checked:border-primary-orange peer-checked:bg-primary-orange dark:border-gray-500">
                        <div className="h-2 w-2 rounded-full bg-white opacity-0 transition-opacity peer-checked:opacity-100" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800 transition-colors peer-checked:text-primary-orange dark:text-gray-200">
                        Normal
                      </span>
                    </div>
                  </div>
                </label>
                <label className="group relative cursor-pointer">
                  <input className="peer sr-only" name="firmness" type="radio" />
                  <div className="flex items-center justify-between rounded-[12px] border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-primary-orange/50 peer-checked:border-primary-orange peer-checked:bg-orange-50/50 peer-checked:shadow-md peer-checked:ring-1 peer-checked:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:peer-checked:bg-primary-orange/10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-gray-300 transition-all peer-checked:border-primary-orange peer-checked:bg-primary-orange dark:border-gray-500">
                        <div className="h-2 w-2 rounded-full bg-white opacity-0 transition-opacity peer-checked:opacity-100" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800 transition-colors peer-checked:text-primary-orange dark:text-gray-200">
                        Soft
                      </span>
                    </div>
                  </div>
                </label>
                <label className="group relative cursor-pointer">
                  <input className="peer sr-only" name="firmness" type="radio" />
                  <div className="flex items-center justify-between rounded-[12px] border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-primary-orange/50 peer-checked:border-primary-orange peer-checked:bg-orange-50/50 peer-checked:shadow-md peer-checked:ring-1 peer-checked:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:peer-checked:bg-primary-orange/10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-gray-300 transition-all peer-checked:border-primary-orange peer-checked:bg-primary-orange dark:border-gray-500">
                        <div className="h-2 w-2 rounded-full bg-white opacity-0 transition-opacity peer-checked:opacity-100" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800 transition-colors peer-checked:text-primary-orange dark:text-gray-200">
                        Hard
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Spice Level */}
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-between">
                <h3 className="text-lg font-bold text-[#181411] dark:text-white">Spice Level</h3>
                <span className="rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  Required
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <label className="group cursor-pointer">
                  <input className="peer sr-only" name="spice" type="radio" />
                  <div className="flex h-10 items-center justify-center rounded-[12px] border border-gray-200 bg-white text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/40 peer-checked:border-primary-orange peer-checked:bg-primary-orange peer-checked:font-semibold peer-checked:text-white peer-checked:shadow-md dark:border-gray-700 dark:bg-surface-dark dark:text-gray-300">
                    None
                  </div>
                </label>
                <label className="group cursor-pointer">
                  <input className="peer sr-only" defaultChecked name="spice" type="radio" />
                  <div className="flex h-10 items-center justify-center rounded-[12px] border border-gray-200 bg-white text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/40 peer-checked:border-primary-orange peer-checked:bg-primary-orange peer-checked:font-semibold peer-checked:text-white peer-checked:shadow-md dark:border-gray-700 dark:bg-surface-dark dark:text-gray-300">
                    Mild
                  </div>
                </label>
                <label className="group cursor-pointer">
                  <input className="peer sr-only" name="spice" type="radio" />
                  <div className="flex h-10 items-center justify-center rounded-[12px] border border-gray-200 bg-white text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/40 peer-checked:border-primary-orange peer-checked:bg-primary-orange peer-checked:font-semibold peer-checked:text-white peer-checked:shadow-md dark:border-gray-700 dark:bg-surface-dark dark:text-gray-300">
                    Medium
                  </div>
                </label>
                <label className="group cursor-pointer">
                  <input className="peer sr-only" name="spice" type="radio" />
                  <div className="flex h-10 items-center justify-center rounded-[12px] border border-gray-200 bg-white text-sm font-medium text-gray-600 transition-all hover:border-primary-orange/40 peer-checked:border-primary-orange peer-checked:bg-primary-orange peer-checked:font-semibold peer-checked:text-white peer-checked:shadow-md dark:border-gray-700 dark:bg-surface-dark dark:text-gray-300">
                    Hot
                  </div>
                </label>
              </div>
            </div>

            {/* Extra Toppings */}
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-between">
                <h3 className="text-lg font-bold text-[#181411] dark:text-white">Extra Toppings</h3>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Optional
                </span>
              </div>
              <div className="flex flex-col gap-3">
                {[
                  {
                    name: 'Extra Chashu Pork',
                    price: '+$3.00',
                    defaultChecked: false,
                  },
                  {
                    name: 'Marinated Egg',
                    price: '+$1.50',
                    defaultChecked: true,
                  },
                  { name: 'Corn', price: '+$0.50', defaultChecked: false },
                  {
                    name: 'Spicy Miso Paste',
                    price: '+$1.00',
                    defaultChecked: false,
                  },
                ].map(input => (
                  <label key={input.name} className="group relative cursor-pointer">
                    <input
                      className="peer sr-only"
                      defaultChecked={input.defaultChecked}
                      type="checkbox"
                    />
                    <div className="flex items-center justify-between rounded-[12px] border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-primary-orange/50 peer-checked:border-primary-orange peer-checked:bg-orange-50/50 peer-checked:shadow-md peer-checked:ring-1 peer-checked:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:peer-checked:bg-primary-orange/10">
                      <div className="flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-[6px] border-2 border-gray-300 text-white transition-all peer-checked:border-primary-orange peer-checked:bg-primary-orange dark:border-gray-500">
                          <span className="material-symbols-outlined text-[18px] opacity-0 transition-opacity peer-checked:opacity-100">
                            check
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-gray-800 transition-colors peer-checked:text-primary-orange dark:text-gray-200">
                          {input.name}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-primary-orange">{input.price}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-[#181411] dark:text-white">
                Special Instructions
              </h3>
              <div className="relative">
                <textarea
                  className="min-h-[100px] w-full resize-none rounded-[12px] border border-gray-200 bg-white p-4 text-gray-800 shadow-sm transition-all placeholder:text-gray-400 focus:border-primary-orange focus:ring-1 focus:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:text-white dark:focus:border-primary-orange sm:text-sm"
                  placeholder="Any allergies or requests? (e.g. No green onions)"
                />
              </div>
            </div>

            {/* Reviews */}
            <div className="flex flex-col gap-6 border-t border-gray-200 py-8 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#181411] dark:text-white">Reviews</h3>
                <button
                  className="text-sm font-semibold text-primary-orange transition-colors hover:text-orange-600"
                  onClick={() => navigate(paths.reviews)}
                >
                  See all
                </button>
              </div>
              <div className="flex items-center gap-4 rounded-[12px] bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-surface-dark dark:ring-white/5">
                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-[12px] bg-orange-50 dark:bg-orange-900/20">
                  <span className="text-2xl font-bold text-primary-orange">4.8</span>
                  <div className="flex text-primary-orange">
                    {[1, 2, 3].map(i => (
                      <span key={i} className="material-symbols-outlined fill-1 text-[14px]">
                        star
                      </span>
                    ))}
                  </div>
                  <span className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                    124 reviews
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  {[5, 4, 3].map(star => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="w-3 text-xs font-bold text-gray-500">{star}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-primary-orange"
                          style={{
                            width: star === 5 ? '80%' : star === 4 ? '15%' : '5%',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-3">
                {[
                  {
                    name: 'Alex M.',
                    time: '2 days ago',
                    initial: 'AM',
                    color: 'text-blue-600 dark:text-blue-300',
                    bg: 'bg-blue-100 dark:bg-blue-900/30',
                    text: '"Absolutely delicious broth! The egg was perfect. Will definitely order again."',
                  },
                  {
                    name: 'Sarah J.',
                    time: '1 week ago',
                    initial: 'SJ',
                    color: 'text-purple-600 dark:text-purple-300',
                    bg: 'bg-purple-100 dark:bg-purple-900/30',
                    text: '"Best ramen in town. Highly recommend adding extra spicy paste if you love heat!"',
                  },
                ].map(review => (
                  <div
                    key={review.name}
                    className="rounded-[12px] bg-white p-4 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-md dark:bg-surface-dark dark:ring-white/5"
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${review.bg} ${review.color}`}
                        >
                          {review.initial}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-900 dark:text-white">
                            {review.name}
                          </span>
                          <span className="text-[10px] text-gray-500">{review.time}</span>
                        </div>
                      </div>
                      <div className="flex text-primary-orange">
                        {[1, 2, 3, 4, 5].map(i => (
                          <span key={i} className="material-symbols-outlined fill-1 text-[14px]">
                            star
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-600 italic dark:text-gray-300">
                      {review.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* You might also like */}
            <div className="mt-4 flex flex-col gap-4 pb-6">
              <h3 className="text-lg font-bold text-[#181411] dark:text-white">
                You might also like
              </h3>
              <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4">
                {[
                  {
                    name: 'Gyoza (6pcs)',
                    price: '$6.50',
                    icon: 'udon',
                    iconColor: 'text-yellow-500',
                    bg: 'bg-yellow-50 dark:bg-yellow-900/10',
                  },
                  {
                    name: 'Iced Green Tea',
                    price: '$3.00',
                    icon: 'emoji_food_beverage',
                    iconColor: 'text-green-500',
                    bg: 'bg-green-50 dark:bg-green-900/10',
                  },
                  {
                    name: 'Mochi Ice Cream',
                    price: '$4.50',
                    icon: 'icecream',
                    iconColor: 'text-pink-500',
                    bg: 'bg-pink-50 dark:bg-pink-900/10',
                  },
                ].map(item => (
                  <div
                    key={item.name}
                    className="group flex w-[150px] min-w-[150px] cursor-pointer flex-col gap-2 rounded-[16px] bg-white p-2.5 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-lg dark:bg-surface-dark dark:ring-white/5"
                  >
                    <div
                      className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[12px] ${item.bg}`}
                    >
                      <span
                        className={`material-symbols-outlined text-5xl transition-transform duration-300 group-hover:scale-110 ${item.iconColor}`}
                      >
                        {item.icon}
                      </span>
                    </div>
                    <div className="flex flex-col px-1 pb-1">
                      <h4 className="truncate text-xs font-bold text-gray-900 dark:text-white">
                        {item.name}
                      </h4>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                          {item.price}
                        </span>
                        <button className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-primary-orange hover:text-white">
                          <span className="material-symbols-outlined text-[16px]">add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="absolute bottom-0 left-0 z-20 w-full border-t border-gray-100 bg-white p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] dark:border-gray-800 dark:bg-[#1f1610]">
          <div className="flex items-center gap-4">
            <div className="flex h-14 items-center rounded-[12px] bg-gray-100 px-2 ring-1 ring-black/5 dark:bg-surface-dark dark:ring-white/5">
              <button className="flex h-full w-10 items-center justify-center text-gray-600 transition-transform active:scale-90 hover:text-primary-orange dark:text-gray-300">
                <span className="material-symbols-outlined font-bold">remove</span>
              </button>
              <span className="w-8 text-center text-lg font-bold text-[#181411] dark:text-white">
                1
              </span>
              <button className="flex h-full w-10 items-center justify-center text-gray-600 transition-transform active:scale-90 hover:text-primary-orange dark:text-gray-300">
                <span className="material-symbols-outlined font-bold">add</span>
              </button>
            </div>
            <button className="flex h-14 flex-1 items-center justify-between rounded-[12px] bg-primary-orange px-6 font-bold text-white shadow-xl shadow-orange-500/20 transition-colors active:scale-[0.98] hover:bg-orange-600">
              <span className="text-base tracking-wide">Add</span>
              <span className="text-base tracking-wide">$16.00</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
