import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { apiClient } from '@/services/api-client';
import { useCart } from '@/providers/cart-context';
import { useAuth } from '@/hooks/use-auth';
import { app } from '@/config';
import { paths } from '@/features/customer';
import { reviewApi, Review, ReviewStats } from '@/api/review.api';
import { MenuHeader } from '../menu/components/menu-header';
import { MenuItem, ModifierGroup, SelectedModifiers } from './types';
import {
  ImageGallery,
  ModifierSelector,
  ReviewSection,
  RelatedItems,
  QuantitySelector,
} from './components';

export function ItemDetailContent() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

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
  const [error, setError] = useState<string | null>(null);

  // Fetch item details
  useEffect(() => {
    if (!itemId) return;

    const fetchItemDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch single item details directly (includes all photos)
        const fetchedItem = await apiClient.getGuestMenuItem(itemId);
        setItem(fetchedItem);

        // Initialize modifiers
        const initialModifiers: SelectedModifiers = {};
        if (fetchedItem.modifierGroups) {
          fetchedItem.modifierGroups.forEach((group: ModifierGroup) => {
            if (group.isRequired && group.options.length > 0 && group.selectionType === 'single') {
              initialModifiers[group.id] = [group.options[0].id];
            } else {
              initialModifiers[group.id] = [];
            }
          });
        }
        setSelectedModifiers(initialModifiers);

        // Fetch related items
        if (fetchedItem.category?.id) {
          const relatedResponse = await apiClient.getGuestMenu({
            categoryId: fetchedItem.category.id,
            limit: 6,
          });
          const related = (relatedResponse.items || relatedResponse.data || [])
            .filter((i: MenuItem) => i.id !== itemId)
            .slice(0, 4);
          setRelatedItems(related);
        }
      } catch (err) {
        console.error('Error fetching item details:', err);
        setError('Failed to load item details');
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
    
    if (item.photos && item.photos.length > 0) {
      return item.photos;
    }
    
    // Fallback to primary photo or placeholder
    const images: string[] = [];
    if (item.primaryPhoto) {
      images.push(item.primaryPhoto);
    } else {
      images.push('https://placehold.co/800x600');
    }
    
    return images;
  };

  const images = getImages();

  // Calculate total price (with rounding for percentage adjustments)
  const calculateTotalPrice = () => {
    if (!item) return 0;
    const basePrice = Number(item.price);
    let total = basePrice * quantity;
    Object.entries(selectedModifiers).forEach(([groupId, optionIds]) => {
      const group = item.modifierGroups?.find(g => g.id === groupId);
      if (group) {
        optionIds.forEach(optionId => {
          const option = group.options.find(o => o.id === optionId);
          if (option) {
            if (option.priceAdjustmentType === 'percentage') {
              const roundedAdjustment = Math.round((basePrice * Number(option.priceAdjustment) / 100) / 1000) * 1000;
              total += roundedAdjustment * quantity;
            } else {
              total += Number(option.priceAdjustment) * quantity;
            }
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

    const basePrice = Number(item.price);
    const cartModifiers: any[] = [];
    Object.entries(selectedModifiers).forEach(([groupId, optionIds]) => {
      const group = item.modifierGroups?.find(g => g.id === groupId);
      if (group) {
        optionIds.forEach(optionId => {
          const option = group.options.find(o => o.id === optionId);
          if (option) {
            const actualAdjustment = option.priceAdjustmentType === 'percentage'
              ? basePrice * Number(option.priceAdjustment) / 100
              : Number(option.priceAdjustment);
            
            cartModifiers.push({
              groupId: group.id,
              groupName: group.name,
              optionId: option.id,
              optionName: option.name,
              priceAdjustment: actualAdjustment,
              priceAdjustmentType: option.priceAdjustmentType || 'fixed',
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

    toast.success(`Đã thêm ${quantity}x ${item.name} vào giỏ hàng`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="size-12 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
      </div>
    );
  }

  // Not found state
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
      <MenuHeader showBack={true} title="Chi tiết món" />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Title */}
        <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          {item.name}
        </h1>

        {/* Two Column Layout */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left Column - Image Gallery */}
          <ImageGallery
            item={item}
            images={images}
            activeImageIndex={activeImageIndex}
            onImageSelect={setActiveImageIndex}
          />

          {/* Right Column - Info, Modifiers, Cart */}
          <div className="space-y-4">
            {/* Price & Prep Time Row */}
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-primary-orange">
                {Number(item.price).toLocaleString()}đ
              </p>
              {item.prepTimeMinutes && (
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <span className="material-symbols-outlined text-base">schedule</span>
                  <span>{item.prepTimeMinutes}-{item.prepTimeMinutes + 5} phút</span>
                </div>
              )}
            </div>

            {/* Rating, Reviews Row */}
            {reviewStats && reviewStats.count > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-lg text-yellow-400" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="font-bold text-gray-900 dark:text-white">{reviewStats.average.toFixed(1)}</span>
                </div>
                <span className="text-gray-300">|</span>
                <button
                  onClick={() => navigate(`${paths.reviews}?itemId=${item?.id}`)}
                  className="text-sm font-medium text-gray-500 hover:text-primary-orange hover:underline"
                >
                  {reviewStats.count} Đánh giá
                </button>
              </div>
            )}

            {/* Description */}
            {item.description && (
              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                {item.description}
              </p>
            )}

            {/* Divider */}
            <hr className="border-gray-200 dark:border-gray-700" />

            {/* Modifier Groups */}
            {item.modifierGroups && item.modifierGroups.length > 0 && (
              <ModifierSelector
                modifierGroups={item.modifierGroups}
                selectedModifiers={selectedModifiers}
                basePrice={Number(item.price)}
                onModifierChange={handleModifierChange}
              />
            )}

            {/* Special Instructions */}
            <div>
              <h3 className="mb-2 text-base font-bold text-gray-900 dark:text-white">Ghi chú cho bếp</h3>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Ví dụ: Không hành, thêm cay..."
                className="w-full resize-none rounded-xl border border-gray-200 p-3 text-sm transition-all placeholder:text-gray-400 focus:border-primary-orange focus:outline-none focus:ring-1 focus:ring-primary-orange dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                rows={3}
              />
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-4 pt-2">
              <QuantitySelector
                quantity={quantity}
                onQuantityChange={setQuantity}
              />

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                disabled={item.status !== 'available'}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary-orange px-6 font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <span className="material-symbols-outlined">shopping_cart</span>
                <span>Thêm - {calculateTotalPrice().toLocaleString()}đ</span>
              </button>
            </div>

            {/* Allergens */}
            {item.allergens && item.allergens.length > 0 && (
              <div className="rounded-xl bg-yellow-50 p-4 dark:bg-yellow-900/20">
                <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                  <span className="material-symbols-outlined text-lg">warning</span>
                  Thông tin dị ứng
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  {item.allergens.join(', ')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Related Items */}
        <RelatedItems items={relatedItems} />

        {/* Customer Reviews Section */}
        <ReviewSection
          itemId={itemId || ''}
          reviews={reviews}
          reviewStats={reviewStats}
          reviewsLoading={reviewsLoading}
        />
      </main>
    </div>
  );
}
