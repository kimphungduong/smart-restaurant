import { useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paths } from '@/features/customer';
import { useCart, CartItem } from '@/providers/cart-context';
import { reviewApi, CreateBulkReviewInput } from '@/api/review.api';
import { toast } from 'sonner';

interface ItemRating {
  menuItemId: string;
  rating: number;
  comment?: string;
  images: string[];
}

const RATING_LABELS: Record<number, string> = {
  1: 'Rất không hài lòng',
  2: 'Không hài lòng',
  3: 'Bình thường',
  4: 'Hài lòng',
  5: 'Rất hài lòng',
};

const IMPRESSION_TAGS = ['Ngon miệng', 'Dịch vụ nhanh', 'Giá trị tốt', 'Không gian đẹp'];

export default function OrderRatingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { items: cartItems, clearCart } = useCart();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [overallRating, setOverallRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [overallComment, setOverallComment] = useState('');
  const [itemRatings, setItemRatings] = useState<Record<string, number>>({});
  const [itemImages, setItemImages] = useState<Record<string, string[]>>({});
  const [activeItemForImage, setActiveItemForImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Group cart items by menuItemId to avoid duplicates
  const uniqueItems = cartItems.reduce((acc, item) => {
    if (!acc.find(i => i.itemId === item.itemId)) {
      acc.push(item);
    }
    return acc;
  }, [] as CartItem[]);

  const handleOverallRatingClick = (star: number) => {
    setOverallRating(star);
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleItemRatingClick = (itemId: string, rating: number) => {
    setItemRatings(prev => ({ ...prev, [itemId]: rating }));
  };

  const handleImageButtonClick = (itemId: string) => {
    setActiveItemForImage(itemId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !activeItemForImage) return;

    // Convert files to base64 data URLs for preview
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target?.result as string;
          setItemImages(prev => ({
            ...prev,
            [activeItemForImage]: [...(prev[activeItemForImage] || []), dataUrl],
          }));
        };
        reader.readAsDataURL(file);
      }
    });

    // Reset input
    e.target.value = '';
  };

  const handleRemoveImage = (itemId: string, index: number) => {
    setItemImages(prev => ({
      ...prev,
      [itemId]: prev[itemId].filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    if (overallRating === 0) {
      toast.error('Vui lòng đánh giá tổng thể');
      return;
    }

    // If no orderId, show demo success
    if (!orderId) {
      setIsSubmitted(true);
      toast.success('Cảm ơn bạn đã đánh giá! (Demo mode)');
      clearCart();
      setTimeout(() => navigate(paths.menu), 2000);
      return;
    }

    setIsSubmitting(true);

    try {
      const reviewData: CreateBulkReviewInput = {
        orderId,
        overallComment,
        tags: selectedTags,
        items: uniqueItems.map(item => ({
          menuItemId: item.itemId,
          rating: itemRatings[item.itemId] || overallRating,
          comment: undefined,
          images: itemImages[item.itemId] || [],
        })),
      };

      await reviewApi.submitBulkReview(reviewData);
      setIsSubmitted(true);
      toast.success('Cảm ơn bạn đã đánh giá!');
      clearCart();
      
      // Navigate after a short delay
      setTimeout(() => {
        navigate(paths.menu);
      }, 2000);
    } catch (error) {
      console.error('Failed to submit review:', error);
      toast.error('Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    clearCart();
    navigate(paths.menu);
  };

  if (isSubmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4 dark:bg-gray-900">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
            <span className="material-symbols-outlined text-4xl">check</span>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            Cảm ơn bạn!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Đánh giá của bạn đã được ghi nhận.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-orange-100 via-amber-50 to-yellow-100 p-4 font-display dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Background Overlay */}
        <div className="fixed inset-0 z-[-1] bg-gradient-to-br from-primary-orange/10 to-amber-500/10 dark:from-black/40 dark:to-black/60" />

        {/* Mobile Container */}
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] dark:bg-background-dark">
          {/* Header */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e6dfdb] bg-white/80 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/90">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                <span className="material-symbols-outlined text-xl">restaurant</span>
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight text-[#181411] dark:text-white">
                  Smart Restaurant
                </h2>
                <p className="text-xs font-medium text-[#8c725f] dark:text-gray-400">Đánh giá đơn hàng</p>
              </div>
            </div>
            <button
              onClick={handleSkip}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </header>

          {/* Scrollable Content */}
          <div className="flex-1 scroll-smooth overflow-x-hidden overflow-y-auto pb-32">
            {/* Thank You Section */}
            <div className="flex flex-col items-center px-5 pb-4 pt-8 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <span className="material-symbols-outlined text-3xl">check</span>
              </div>
              <h1 className="mb-2 text-2xl font-bold leading-tight text-[#181411] dark:text-white">
                Cảm ơn quý khách!
              </h1>
              <p className="max-w-[260px] text-sm leading-relaxed text-[#8c725f] dark:text-gray-400">
                Hy vọng quý khách đã có một bữa ăn ngon miệng. Hãy chia sẻ cảm nhận nhé!
              </p>

              {/* Overall Rating Stars */}
              <div className="mb-2 mt-6 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => handleOverallRatingClick(star)}
                    className={`transition-transform hover:scale-110 ${
                      star <= overallRating ? 'text-primary-orange' : 'text-gray-300 dark:text-gray-600'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-4xl"
                      style={{
                        fontVariationSettings: `'FILL' ${star <= overallRating ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
                      }}
                    >
                      star
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-primary-orange">
                {overallRating > 0 ? RATING_LABELS[overallRating] : 'Chạm để đánh giá'}
              </p>
            </div>

            {/* Tags Section */}
            <div className="px-5 py-2">
              <p className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                Điều gì làm bạn ấn tượng?
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {IMPRESSION_TAGS.map(tag => (
                  <button
                    key={tag}
                    onClick={() => handleTagToggle(tag)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      selectedTags.includes(tag)
                        ? 'border-primary-orange bg-primary-orange/10 font-bold text-primary-orange'
                        : 'border-gray-200 bg-white text-[#8c725f] hover:border-primary-orange hover:text-primary-orange dark:border-white/10 dark:bg-white/5 dark:text-gray-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Section */}
            <div className="mt-6 px-5">
              <div className="relative">
                <textarea
                  value={overallComment}
                  onChange={(e) => setOverallComment(e.target.value)}
                  className="min-h-[100px] w-full resize-none rounded-xl border border-gray-200 bg-white p-4 text-sm text-[#181411] outline-none placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-gray-500"
                  placeholder="Chia sẻ thêm về trải nghiệm của bạn (tùy chọn)..."
                />
              </div>
            </div>

            {/* Divider */}
            <div className="mb-6 mt-8 h-2 w-full bg-[#f5f2f0] dark:bg-white/5" />

            {/* Item Ratings */}
            {uniqueItems.length > 0 && (
              <div className="px-5 pb-2">
                <h3 className="mb-4 text-lg font-bold leading-tight text-[#181411] dark:text-white">
                  Đánh giá món ăn
                </h3>
                <div className="flex flex-col gap-4">
                  {uniqueItems.map(item => (
                    <div
                      key={item.itemId}
                      className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-white/5 dark:bg-white/5"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="size-16 shrink-0 rounded-xl bg-gray-100 bg-cover bg-center bg-no-repeat"
                          style={{
                            backgroundImage: item.imageUrl
                              ? `url("${item.imageUrl}")`
                              : 'url("https://placehold.co/64x64?text=🍽️")',
                          }}
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <p className="mb-1 text-sm font-semibold leading-tight text-[#181411] dark:text-white">
                            {item.name}
                          </p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                onClick={() => handleItemRatingClick(item.itemId, star)}
                                className={`transition-transform hover:scale-110 ${
                                  star <= (itemRatings[item.itemId] || 0)
                                    ? 'text-primary-orange'
                                    : 'text-gray-300 dark:text-gray-600'
                                }`}
                              >
                                <span
                                  className="material-symbols-outlined text-lg"
                                  style={{
                                    fontVariationSettings: `'FILL' ${
                                      star <= (itemRatings[item.itemId] || 0) ? 1 : 0
                                    }, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
                                  }}
                                >
                                  star
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                        {/* Add Photo Button */}
                        <button
                          onClick={() => handleImageButtonClick(item.itemId)}
                          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange transition hover:bg-primary-orange/20"
                          title="Thêm ảnh"
                        >
                          <span className="material-symbols-outlined text-xl">add_photo_alternate</span>
                        </button>
                      </div>

                      {/* Image Preview */}
                      {itemImages[item.itemId]?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {itemImages[item.itemId].map((img, index) => (
                            <div key={index} className="relative">
                              <img
                                src={img}
                                alt={`Review image ${index + 1}`}
                                className="size-16 rounded-lg object-cover"
                              />
                              <button
                                onClick={() => handleRemoveImage(item.itemId, index)}
                                className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red-500 text-white shadow"
                              >
                                <span className="material-symbols-outlined text-sm">close</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {uniqueItems.length === 0 && (
              <div className="px-5 pb-2 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Không có món ăn để đánh giá
                </p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#f5f2f0] bg-white/90 p-5 backdrop-blur-lg dark:border-white/5 dark:bg-[#23170f]/95">
            <div className="flex gap-3">
              <button
                onClick={handleSkip}
                disabled={isSubmitting}
                className="flex h-12 flex-1 items-center justify-center rounded-xl text-sm font-bold tracking-wide text-[#8c725f] transition active:scale-95 hover:bg-gray-50 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Bỏ qua
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || overallRating === 0}
                className="flex flex-[2] h-12 items-center justify-center gap-2 rounded-xl bg-primary-orange text-sm font-bold tracking-wide text-white shadow-lg shadow-primary-orange/30 transition active:scale-95 hover:bg-primary-orange/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                    Đang gửi...
                  </>
                ) : (
                  'Gửi đánh giá'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
