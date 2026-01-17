import { useNavigate } from 'react-router-dom';
import { Review, ReviewStats } from '@/api/review.api';
import { paths } from '@/features/customer';
import { useState } from 'react';

interface ReviewSectionProps {
  itemId: string;
  reviews: Review[];
  reviewStats: ReviewStats | null;
  reviewsLoading: boolean;
}

// Generate avatar URL from name
const getAvatarUrl = (name: string | undefined, avatar: string | null | undefined) => {
  if (avatar) return avatar;
  const displayName = name || 'Khách';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=f97316&color=fff&size=80`;
};

// Rating distribution bar component
function RatingBar({ rating, count, maxCount }: { rating: number; count: number; maxCount: number }) {
  const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
  
  return (
    <div className="flex items-center gap-2">
      <span className="w-3 text-xs font-medium text-gray-600 dark:text-gray-400">{rating}</span>
      <span className="material-symbols-outlined text-xs text-yellow-400" style={{ fontVariationSettings: "'FILL' 1" }}>
        star
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-6 text-right text-xs text-gray-500 dark:text-gray-400">{count}</span>
    </div>
  );
}

// Single review card component
function ReviewCard({ review }: { review: Review }) {
  const [helpfulClicked, setHelpfulClicked] = useState(false);
  
  const userName = review.user?.fullName || 'Khách ẩn danh';
  const userAvatar = getAvatarUrl(review.user?.fullName, review.user?.avatar);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      {/* User Info & Rating */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img
            src={userAvatar}
            alt={userName}
            className="size-10 rounded-full object-cover ring-2 ring-orange-100 dark:ring-gray-600"
          />
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{userName}</p>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center">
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
                <span className="ml-1 flex items-center gap-0.5 rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                  Đã mua
                </span>
              )}
            </div>
          </div>
        </div>
        <span className="text-xs text-gray-400">
          {new Date(review.createdAt).toLocaleDateString('vi-VN')}
        </span>
      </div>

      {/* Tags */}
      {review.tags && review.tags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {review.tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-50 to-amber-50 px-2.5 py-1 text-[11px] font-medium text-orange-600 dark:from-orange-900/30 dark:to-amber-900/30 dark:text-orange-400"
            >
              <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                thumb_up
              </span>
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Comment */}
      {review.comment && (
        <p className="mb-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          "{review.comment}"
        </p>
      )}

      {/* Images */}
      {review.images && review.images.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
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

      {/* Helpful Button */}
      <div className="flex items-center justify-end pt-2">
        <button
          onClick={() => setHelpfulClicked(!helpfulClicked)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
            helpfulClicked
              ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
              : 'bg-gray-100 text-gray-500 hover:bg-orange-50 hover:text-orange-600 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-orange-900/20 dark:hover:text-orange-400'
          }`}
        >
          <span
            className="material-symbols-outlined text-sm"
            style={{ fontVariationSettings: `'FILL' ${helpfulClicked ? 1 : 0}` }}
          >
            thumb_up
          </span>
          Hữu ích
        </button>
      </div>
    </div>
  );
}

export function ReviewSection({ itemId, reviews, reviewStats, reviewsLoading }: ReviewSectionProps) {
  const navigate = useNavigate();
  
  // Calculate max count for rating bars
  const ratingDistribution = reviewStats?.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const maxCount = Math.max(...Object.values(ratingDistribution), 1);

  return (
    <div className="border-t border-gray-100 px-4 py-8 sm:px-6 dark:border-gray-800">
      {/* Section Header */}
      <div className="mb-6 flex items-center gap-2">
        <span className="material-symbols-outlined text-2xl text-primary-orange" style={{ fontVariationSettings: "'FILL' 1" }}>
          reviews
        </span>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Đánh giá từ khách hàng</h2>
      </div>

      {reviewsLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="size-8 animate-spin rounded-full border-3 border-primary-orange border-t-transparent"></div>
        </div>
      ) : reviews.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Stats Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 p-5 dark:from-gray-800 dark:to-gray-800/80">
              {/* Average Rating */}
              <div className="mb-4 text-center">
                <div className="text-5xl font-bold text-gray-900 dark:text-white">
                  {reviewStats?.average.toFixed(1) || '0.0'}
                </div>
                <div className="mb-1 mt-2 flex items-center justify-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span
                      key={star}
                      className={`material-symbols-outlined text-lg ${
                        star <= Math.round(reviewStats?.average || 0) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                      }`}
                      style={{ fontVariationSettings: `'FILL' ${star <= Math.round(reviewStats?.average || 0) ? 1 : 0}` }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {reviewStats?.count || 0} đánh giá
                </p>
              </div>

              {/* Rating Distribution */}
              <div className="space-y-2">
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
            {reviews.slice(0, 6).map(review => (
              <ReviewCard key={review.id} review={review} />
            ))}

            {reviews.length > 6 && (
              <button
                onClick={() => navigate(`${paths.reviews}?itemId=${itemId}`)}
                className="w-full rounded-xl border-2 border-dashed border-orange-200 bg-orange-50/50 py-4 text-center text-sm font-semibold text-primary-orange transition-all hover:border-orange-300 hover:bg-orange-100/50 dark:border-orange-800 dark:bg-orange-900/10 dark:hover:border-orange-700 dark:hover:bg-orange-900/20"
              >
                <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-lg">expand_more</span>
                  Xem tất cả {reviews.length} đánh giá
                </span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 py-12 text-center dark:border-gray-700 dark:bg-gray-800/30">
          <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
            <span className="material-symbols-outlined text-3xl text-gray-400">rate_review</span>
          </div>
          <p className="mb-1 font-medium text-gray-600 dark:text-gray-400">Chưa có đánh giá nào</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Hãy là người đầu tiên đánh giá món này!</p>
        </div>
      )}
    </div>
  );
}
