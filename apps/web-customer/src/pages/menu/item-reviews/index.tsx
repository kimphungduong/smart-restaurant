import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Review, ReviewStats, reviewApi } from '@/api/review.api';
import { client } from '@/api/axios';

// Generate avatar URL from name
const getAvatarUrl = (name: string | undefined, avatar: string | null | undefined) => {
  if (avatar) return avatar;
  const displayName = name || 'Khách';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=f97316&color=fff&size=80`;
};

// Safe date formatting with relative time
const formatReviewDate = (dateValue: string | Date | undefined | null): string => {
  if (!dateValue) return '';
  try {
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    if (isNaN(date.getTime())) return '';
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hôm nay';
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays < 7) return `${diffDays} ngày trước`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} tuần trước`;
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return '';
  }
};

// Rating Bar Component
function RatingBar({ rating, count, maxCount }: { rating: number; count: number; maxCount: number }) {
  const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-4 text-sm font-medium text-gray-600 dark:text-gray-400">{rating}</span>
      <span className="material-symbols-outlined text-sm text-yellow-400" style={{ fontVariationSettings: "'FILL' 1" }}>
        star
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-8 text-right text-sm text-gray-500 dark:text-gray-400">{count}</span>
    </div>
  );
}

// Review Card Component
function ReviewCard({ review }: { review: Review }) {
  const userName = review.user?.fullName || 'Khách ẩn danh';
  const userAvatar = getAvatarUrl(review.user?.fullName, review.user?.avatar);
  const reviewDate = review.createdAt || (review as any).created_at || '';

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      {/* User Info & Rating */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={userAvatar}
            alt={userName}
            className="size-11 rounded-full object-cover ring-2 ring-orange-100 dark:ring-gray-600"
          />
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{userName}</p>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className={`material-symbols-outlined text-sm ${
                      star <= review.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                    }`}
                    style={{ fontVariationSettings: `'FILL' ${star <= review.rating ? 1 : 0}` }}
                  >
                    star
                  </span>
                ))}
              </div>
              {review.user && (
                <span className="flex items-center gap-0.5 rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                  Đã mua
                </span>
              )}
            </div>
          </div>
        </div>
        <span className="whitespace-nowrap text-xs text-gray-400">{formatReviewDate(reviewDate)}</span>
      </div>

      {/* Comment */}
      {review.comment && (
        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          "{review.comment}"
        </p>
      )}

      {/* Images */}
      {review.images && review.images.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Review image ${idx + 1}`}
              className="size-16 rounded-lg object-cover shadow-sm"
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ItemReviewsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const itemId = searchParams.get('itemId');

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [menuItemName, setMenuItemName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!itemId) {
        setError('Không tìm thấy món ăn');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Fetch reviews and stats
        const reviewData = await reviewApi.getReviewsByMenuItem(itemId);
        setReviews(reviewData.reviews || []);
        setReviewStats(reviewData.stats || null);

        // Fetch menu item name
        try {
          const menuItemRes = await client.get(`menu-items/${itemId}`);
          const menuItem = menuItemRes.data?.data || menuItemRes.data;
          setMenuItemName(menuItem?.name || 'Món ăn');
        } catch {
          setMenuItemName('Món ăn');
        }

        setError(null);
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
        setError('Không thể tải đánh giá');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [itemId]);

  // Calculate rating distribution
  const ratingDistribution = reviewStats?.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const maxCount = Math.max(...Object.values(ratingDistribution), 1);

  return (
    <div className="min-h-screen bg-gray-50 font-work dark:bg-[#1a1613]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur-lg dark:border-gray-800 dark:bg-[#2c2019]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button
            onClick={() => navigate(-1)}
            className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-primary-orange hover:text-white dark:bg-white/10 dark:text-white"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Đánh giá</h1>
          <div className="w-10" />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-6 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="size-10 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
            <p className="mt-4 text-sm text-gray-500">Đang tải đánh giá...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="material-symbols-outlined text-5xl text-red-400">error</span>
            <p className="mt-4 text-gray-500">{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 rounded-xl bg-primary-orange px-6 py-2 font-semibold text-white"
            >
              Quay lại
            </button>
          </div>
        ) : (
          <>
            {/* Menu Item Name */}
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{menuItemName}</h2>
              <p className="mt-1 text-sm text-gray-500">{reviewStats?.count || 0} đánh giá từ khách hàng</p>
            </div>

            {/* Stats and Reviews Grid - Responsive Layout */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left: Stats Summary - Sticky on Desktop */}
              <div className="lg:col-span-1">
                <div className="sticky top-24 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 p-6 shadow-sm dark:from-gray-800 dark:to-gray-800/80">
                  {/* Average Rating */}
                  <div className="mb-6 text-center">
                    <div className="text-5xl font-bold text-gray-900 dark:text-white">
                      {reviewStats?.average?.toFixed(1) || '0.0'}
                    </div>
                    <div className="mb-2 mt-3 flex items-center justify-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span
                          key={star}
                          className={`material-symbols-outlined text-2xl ${
                            star <= Math.round(reviewStats?.average || 0) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                          }`}
                          style={{ fontVariationSettings: `'FILL' ${star <= Math.round(reviewStats?.average || 0) ? 1 : 0}` }}
                        >
                          star
                        </span>
                      ))}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Dựa trên {reviewStats?.count || 0} đánh giá
                    </p>
                  </div>

                  {/* Rating Distribution */}
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map(rating => (
                      <RatingBar
                        key={rating}
                        rating={rating}
                        count={ratingDistribution[rating] || 0}
                        maxCount={maxCount}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Reviews List */}
              <div className="space-y-4 lg:col-span-2">
                {reviews.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 py-16 text-center dark:border-gray-700 dark:bg-gray-800/30">
                    <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                      <span className="material-symbols-outlined text-4xl text-gray-400">rate_review</span>
                    </div>
                    <h3 className="mb-2 text-lg font-bold text-gray-800 dark:text-white">Chưa có đánh giá</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Hãy là người đầu tiên đánh giá món này!</p>
                  </div>
                ) : (
                  reviews.map(review => (
                    <ReviewCard key={review.id} review={review} />
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
