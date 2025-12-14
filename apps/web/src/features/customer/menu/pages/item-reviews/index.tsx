import { useNavigate } from 'react-router-dom';

export default function ItemReviewsPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-gray-100 font-inter">
        <div className="relative flex h-full max-h-screen w-full max-w-[400px] flex-col bg-background-light dark:bg-background-dark sm:max-h-[850px] sm:rounded-xl sm:shadow-2xl sm:border-none">
          {/* Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#f0ebe9] bg-white px-4 py-3 dark:border-[#3e2d23] dark:bg-[#2c2019]">
            <button
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-lg font-bold text-neutral-900 dark:text-white">Reviews</h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden bg-background-light pb-6 dark:bg-background-dark">
            <div className="p-5">
              <h2 className="mb-6 text-center text-xl font-bold text-[#181411] dark:text-white">
                Signature Tonkotsu Ramen
              </h2>

              {/* Summary Card */}
              <div className="mb-8 flex items-center gap-4 rounded-[12px] bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-surface-dark dark:ring-white/5">
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-[12px] bg-orange-50 dark:bg-orange-900/20">
                  <span className="text-3xl font-bold text-primary-orange">4.8</span>
                  <div className="mt-1 flex text-primary-orange">
                    {[1, 2, 3, 4, 5].map(i => (
                      <span key={i} className="material-symbols-outlined fill-1 text-[12px]">
                        star
                      </span>
                    ))}
                  </div>
                  <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">124 reviews</span>
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  {[
                    { stars: 5, pct: '80%' },
                    { stars: 4, pct: '15%' },
                    { stars: 3, pct: '5%' },
                    { stars: 2, pct: '0%' },
                    { stars: 1, pct: '0%' },
                  ].map(row => (
                    <div key={row.stars} className="flex items-center gap-2">
                      <span className="w-3 text-xs font-bold text-gray-500">{row.stars}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-primary-orange"
                          style={{ width: row.pct }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review List */}
              <div className="grid gap-4">
                {[
                  {
                    name: 'Alex M.',
                    time: '2 days ago',
                    initial: 'AM',
                    color: 'text-blue-600 dark:text-blue-300',
                    bg: 'bg-blue-100 dark:bg-blue-900/30',
                    rating: 5,
                    text: '"Absolutely delicious broth! The egg was perfect. Will definitely order again."',
                  },
                  {
                    name: 'Sarah J.',
                    time: '1 week ago',
                    initial: 'SJ',
                    color: 'text-purple-600 dark:text-purple-300',
                    bg: 'bg-purple-100 dark:bg-purple-900/30',
                    rating: 5,
                    text: '"Best ramen in town. Highly recommend adding extra spicy paste if you love heat!"',
                  },
                  {
                    name: 'David K.',
                    time: '2 weeks ago',
                    initial: 'DK',
                    color: 'text-green-600 dark:text-green-300',
                    bg: 'bg-green-100 dark:bg-green-900/30',
                    rating: 4,
                    text: '"Great flavor, but I wish the portion size was a bit larger. The chashu was amazing though."',
                  },
                  {
                    name: 'Emily W.',
                    time: '1 month ago',
                    initial: 'EW',
                    color: 'text-pink-600 dark:text-pink-300',
                    bg: 'bg-pink-100 dark:bg-pink-900/30',
                    rating: 5,
                    text: '"Authentic taste! Reminds me of my trip to Japan. fast service too."',
                  },
                ].map((review, idx) => (
                  <div
                    key={idx}
                    className="rounded-[12px] bg-white p-4 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-md dark:bg-surface-dark dark:ring-white/5"
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${review.bg} ${review.color}`}
                        >
                          {review.initial}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {review.name}
                          </span>
                          <span className="text-xs text-gray-500">{review.time}</span>
                        </div>
                      </div>
                      <div className="flex text-primary-orange">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={`material-symbols-outlined text-[16px] ${
                              i < review.rating ? 'fill-1' : 'opacity-30'
                            }`}
                          >
                            star
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="pl-[52px] text-sm leading-relaxed text-gray-600 italic dark:text-gray-300">
                      {review.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
