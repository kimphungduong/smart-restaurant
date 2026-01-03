import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/api-client';
import { useCart } from '@/providers/cart-context';
import { paths } from '@/features/customer';
import { reviewApi, Review, ReviewStats } from '@/api/review.api';

interface ModifierOption {
  id: string;
  name: string;
  priceAdjustment: number;
}

interface ModifierGroup {
  id: string;
  name: string;
  selectionType: 'single' | 'multiple';
  isRequired: boolean;
  minSelections: number;
  maxSelections?: number;
  options: ModifierOption[];
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  primaryPhoto?: string;
  imageUrl?: string;
  photos?: { id: string; url: string; isPrimary: boolean }[];
  isChefRecommended?: boolean;
  status: 'available' | 'sold_out' | 'unavailable';
  prepTimeMinutes?: number;
  category?: {
    id: string;
    name: string;
  };
  modifierGroups?: ModifierGroup[];
  allergens?: string[];
}

interface SelectedModifiers {
  [groupId: string]: string[];
}

export default function ItemDetailPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<SelectedModifiers>({});
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [relatedItems, setRelatedItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Fetch item details
  useEffect(() => {
    if (!itemId) return;

    const fetchItemDetails = async () => {
      try {
        setLoading(true);
        const response = await apiClient.getGuestMenu({ limit: 100 });
        const items = response.items || response.data || [];
        const foundItem = items.find((i: MenuItem) => i.id === itemId);

        if (foundItem) {
          setItem(foundItem);

          // Initialize modifiers
          const initialModifiers: SelectedModifiers = {};
          if (foundItem.modifierGroups) {
            foundItem.modifierGroups.forEach((group: ModifierGroup) => {
              if (group.isRequired && group.options.length > 0 && group.selectionType === 'single') {
                initialModifiers[group.id] = [group.options[0].id];
              } else {
                initialModifiers[group.id] = [];
              }
            });
          }
          setSelectedModifiers(initialModifiers);

          // Fetch related items
          if (foundItem.category?.id) {
            const relatedResponse = await apiClient.getGuestMenu({
              categoryId: foundItem.category.id,
              limit: 6,
            });
            const related = (relatedResponse.items || relatedResponse.data || [])
              .filter((i: MenuItem) => i.id !== itemId)
              .slice(0, 4);
            setRelatedItems(related);
          }
        }
      } catch (error) {
        console.error('Failed to fetch item details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchItemDetails();
  }, [itemId]);

  // Fetch reviews for this item
  useEffect(() => {
    if (!itemId) return;

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        const data = await reviewApi.getReviewsByMenuItem(itemId);
        setReviews(data.reviews || []);
        setReviewStats(data.stats || null);
      } catch (error) {
        console.error('Failed to fetch reviews:', error);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [itemId]);

  // Get all images for gallery
  const getImages = () => {
    if (!item) return [];
    const images: string[] = [];
    if (item.primaryPhoto) images.push(item.primaryPhoto);
    if (item.photos) {
      item.photos.forEach(photo => {
        if (!photo.isPrimary) images.push(photo.url);
      });
    }
    if (item.imageUrl && !images.includes(item.imageUrl)) images.push(item.imageUrl);
    if (images.length === 0) images.push('https://placehold.co/800x600');
    return images;
  };

  const images = getImages();

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!item) return 0;
    let total = Number(item.price) * quantity;
    Object.entries(selectedModifiers).forEach(([groupId, optionIds]) => {
      const group = item.modifierGroups?.find(g => g.id === groupId);
      if (group) {
        optionIds.forEach(optionId => {
          const option = group.options.find(o => o.id === optionId);
          if (option) {
            total += Number(option.priceAdjustment) * quantity;
          }
        });
      }
    });
    return total;
  };

  // Handle modifier selection
  const handleModifierChange = (groupId: string, optionId: string, selectionType: 'single' | 'multiple') => {
    setSelectedModifiers(prev => {
      const current = prev[groupId] || [];
      if (selectionType === 'single') {
        return { ...prev, [groupId]: [optionId] };
      } else {
        if (current.includes(optionId)) {
          return { ...prev, [groupId]: current.filter(id => id !== optionId) };
        } else {
          return { ...prev, [groupId]: [...current, optionId] };
        }
      }
    });
  };

  // Handle add to cart
  const handleAddToCart = () => {
    if (!item) return;

    const cartModifiers: any[] = [];
    Object.entries(selectedModifiers).forEach(([groupId, optionIds]) => {
      const group = item.modifierGroups?.find(g => g.id === groupId);
      if (group) {
        optionIds.forEach(optionId => {
          const option = group.options.find(o => o.id === optionId);
          if (option) {
            cartModifiers.push({
              groupId: group.id,
              groupName: group.name,
              optionId: option.id,
              optionName: option.name,
              priceAdjustment: option.priceAdjustment,
            });
          }
        });
      }
    });

    addItem({
      itemId: item.id,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      quantity,
      imageUrl: item.primaryPhoto || item.imageUrl,
      modifiers: cartModifiers,
      specialInstructions,
    });

    navigate(paths.order.cart);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="size-12 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-4 dark:bg-gray-900">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Không tìm thấy món ăn</h2>
        <button
          onClick={() => navigate(paths.menu)}
          className="rounded-xl bg-primary-orange px-6 py-3 font-bold text-white"
        >
          Quay lại thực đơn
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/80 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-all hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 max-w-[200px] sm:max-w-none">
            {item.name}
          </h1>
          <button
            onClick={() => navigate(paths.order.cart)}
            className="flex size-10 items-center justify-center rounded-full bg-primary-orange text-white"
          >
            <span className="material-symbols-outlined">shopping_cart</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left Column - Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
              <img
                src={images[activeImageIndex]}
                alt={item.name}
                className="h-full w-full object-cover"
              />
              {item.status !== 'available' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="rounded-lg bg-red-500 px-4 py-2 font-bold text-white">
                    {item.status === 'sold_out' ? 'Hết món' : 'Không có sẵn'}
                  </span>
                </div>
              )}
              {item.isChefRecommended && (
                <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-primary-orange px-3 py-1.5 text-sm font-bold text-white">
                  <span className="material-symbols-outlined text-lg">recommend</span>
                  Đề xuất
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      idx === activeImageIndex
                        ? 'border-primary-orange ring-2 ring-primary-orange/30'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            {/* Title & Price */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                {item.category && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    {item.category.name}
                  </span>
                )}
                {item.prepTimeMinutes && (
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                    {item.prepTimeMinutes} phút
                  </span>
                )}
              </div>
              <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">{item.name}</h1>
              <p className="text-2xl font-bold text-primary-orange">{Number(item.price).toLocaleString()}đ</p>
            </div>

            {/* Description */}
            <div>
              <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">Mô tả</h3>
              <p className="text-gray-600 leading-relaxed dark:text-gray-400">{item.description}</p>
            </div>

            {/* Allergens if any */}
            {item.allergens && item.allergens.length > 0 && (
              <div className="rounded-xl bg-yellow-50 p-4 dark:bg-yellow-900/20">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-yellow-800 dark:text-yellow-200">
                  <span className="material-symbols-outlined text-lg">warning</span>
                  Thông tin dị ứng
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  {item.allergens.join(', ')}
                </p>
              </div>
            )}

            {/* Modifier Groups */}
            {item.modifierGroups && item.modifierGroups.length > 0 && (
              <div className="space-y-4">
                {item.modifierGroups.map(group => (
                  <div key={group.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{group.name}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        group.isRequired
                          ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {group.isRequired ? 'Bắt buộc' : 'Tùy chọn'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {group.options.map(option => (
                        <label
                          key={option.id}
                          className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 p-3 transition-all hover:border-primary-orange/50 dark:border-gray-700"
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type={group.selectionType === 'single' ? 'radio' : 'checkbox'}
                              name={`modifier-${group.id}`}
                              checked={selectedModifiers[group.id]?.includes(option.id) || false}
                              onChange={() => handleModifierChange(group.id, option.id, group.selectionType)}
                              className="size-4 accent-primary-orange"
                            />
                            <span className="text-gray-900 dark:text-white">{option.name}</span>
                          </div>
                          {option.priceAdjustment !== 0 && (
                            <span className="font-medium text-primary-orange">
                              {option.priceAdjustment > 0 ? '+' : ''}{Number(option.priceAdjustment).toLocaleString()}đ
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Special Instructions */}
            <div>
              <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">Ghi chú đặc biệt</h3>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Dị ứng, yêu cầu đặc biệt... (ví dụ: Không hành)"
                className="w-full resize-none rounded-xl border border-gray-200 p-4 text-sm transition-all focus:border-primary-orange focus:ring-1 focus:ring-primary-orange dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                rows={3}
              />
            </div>

            {/* Reviews Link */}
            <button
              onClick={() => navigate(`${paths.reviews}?itemId=${item.id}`)}
              className="flex w-full items-center justify-between rounded-xl border border-gray-200 p-4 transition-all hover:border-primary-orange hover:bg-orange-50 dark:border-gray-700 dark:hover:bg-orange-900/10"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary-orange">star</span>
                <span className="font-medium text-gray-900 dark:text-white">Xem đánh giá</span>
              </div>
              <span className="material-symbols-outlined text-gray-400">chevron_right</span>
            </button>

            {/* Quantity & Add to Cart */}
            <div className="sticky bottom-4 flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-2 py-1 dark:bg-gray-700">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="flex size-10 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-600"
                >
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <span className="w-8 text-center text-lg font-bold text-gray-900 dark:text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="flex size-10 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-600"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={item.status !== 'available'}
                className="flex h-14 flex-1 items-center justify-between rounded-xl bg-gradient-to-r from-primary-orange to-orange-500 px-6 font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Thêm vào giỏ</span>
                <span>{calculateTotalPrice().toLocaleString()}đ</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Items */}
        {relatedItems.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">Món liên quan</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {relatedItems.map(relatedItem => (
                <button
                  key={relatedItem.id}
                  onClick={() => navigate(`${paths.menu}/${relatedItem.id}`)}
                  className="group overflow-hidden rounded-xl border border-gray-100 bg-white text-left transition-all hover:border-primary-orange/30 hover:shadow-lg dark:border-gray-800 dark:bg-gray-800"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={relatedItem.primaryPhoto || relatedItem.imageUrl || 'https://placehold.co/400x300'}
                      alt={relatedItem.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-gray-900 line-clamp-1 dark:text-white">{relatedItem.name}</h3>
                    <p className="mt-1 font-bold text-primary-orange">{Number(relatedItem.price).toLocaleString()}đ</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews Section */}
        <div className="mt-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Đánh giá từ khách hàng</h2>
            {reviewStats && reviewStats.count > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span
                      key={star}
                      className={`material-symbols-outlined text-lg ${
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
                <span className="font-semibold text-gray-900 dark:text-white">
                  {reviewStats.average.toFixed(1)}
                </span>
                <span className="text-sm text-gray-500">({reviewStats.count} đánh giá)</span>
              </div>
            )}
          </div>

          {reviewsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="size-8 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.slice(0, 5).map(review => (
                <div
                  key={review.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                >
                  {/* Review Header */}
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span
                          key={star}
                          className={`material-symbols-outlined text-base ${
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
                    <span className="text-xs text-gray-500">
                      {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  {/* Tags */}
                  {review.tags && review.tags.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1">
                      {review.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Comment */}
                  {review.comment && (
                    <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
                  )}

                  {/* Images */}
                  {review.images && review.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {review.images.map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Review image ${idx + 1}`}
                          className="size-20 rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {reviews.length > 5 && (
                <button
                  onClick={() => navigate(`${paths.reviews}?itemId=${item?.id}`)}
                  className="w-full rounded-xl border border-gray-200 py-3 text-center font-medium text-primary-orange transition hover:bg-orange-50 dark:border-gray-700 dark:hover:bg-orange-900/10"
                >
                  Xem tất cả {reviews.length} đánh giá
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 py-12 text-center dark:border-gray-700 dark:bg-gray-800/50">
              <span className="material-symbols-outlined mb-2 text-4xl text-gray-400">rate_review</span>
              <p className="text-gray-500 dark:text-gray-400">Chưa có đánh giá nào cho món này</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
