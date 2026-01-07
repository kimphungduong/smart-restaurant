import { useNavigate } from 'react-router-dom';
import { Review, ReviewStats } from '@/api/review.api';
import { paths } from '@/features/customer';

interface ReviewSectionProps {
  itemId: string;
  reviews: Review[];
  reviewStats: ReviewStats | null;
  reviewsLoading: boolean;
}

export function ReviewSection({ itemId, reviews, reviewStats, reviewsLoading }: ReviewSectionProps) {
  const navigate = useNavigate();

  return (
    <div className="border-t border-gray-100 px-4 py-8 sm:px-6 dark:border-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Đánh giá từ khách hàng</h2>
        {reviewStats && reviewStats.count > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map(star => (
                <span
                  key={star}
                  className={`material-symbols-outlined text-base ${
                    star <= Math.round(reviewStats.average) ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                  style={{
                    fontVariationSettings: `'FILL' ${star <= Math.round(reviewStats.average) ? 1 : 0}`,
                  }}
                >
                  star
                </span>
              ))}
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {reviewStats.average.toFixed(1)}
            </span>
            <span className="text-xs text-gray-500">({reviewStats.count})</span>
          </div>
        )}
      </div>

      {reviewsLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="size-6 animate-spin rounded-full border-2 border-primary-orange border-t-transparent"></div>
        </div>
      ) : reviews.length > 0 ? (
        <div className="space-y-3">
          {reviews.slice(0, 5).map(review => (
            <div
              key={review.id}
              className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
            >
              {/* Review Header */}
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span
                      key={star}
                      className={`material-symbols-outlined text-sm ${
                        star <= review.rating ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      style={{
                        fontVariationSettings: `'FILL' ${star <= review.rating ? 1 : 0}`,
                      }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>

              {/* Tags */}
              {review.tags && review.tags.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1">
                  {review.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-medium text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Comment */}
              {review.comment && (
                <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
              )}

              {/* Images */}
              {review.images && review.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {review.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Review image ${idx + 1}`}
                      className="size-16 rounded-lg object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}

          {reviews.length > 5 && (
            <button
              onClick={() => navigate(`${paths.reviews}?itemId=${itemId}`)}
              className="w-full rounded-xl border border-gray-200 py-3 text-center text-sm font-medium text-primary-orange transition hover:bg-orange-50 dark:border-gray-700 dark:hover:bg-orange-900/10"
            >
              Xem tất cả {reviews.length} đánh giá
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 py-8 text-center dark:border-gray-700 dark:bg-gray-800/50">
          <span className="material-symbols-outlined mb-1 text-3xl text-gray-400">rate_review</span>
          <p className="text-sm text-gray-500 dark:text-gray-400">Chưa có đánh giá nào cho món này</p>
        </div>
      )}
    </div>
  );
}
