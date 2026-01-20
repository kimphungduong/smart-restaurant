import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { useCart } from '@/providers/cart-context';
import { apiClient } from '@/services/api-client';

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
  isChefRecommended?: boolean;
  status: 'available' | 'sold_out' | 'unavailable';
  prepTimeMinutes?: number;
  category?: {
    id: string;
    name: string;
  };
  modifierGroups?: ModifierGroup[];
}

interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemId: string | null;
}

interface SelectedModifiers {
  [groupId: string]: string[]; // array of optionIds
}

export function ItemDetailModal({ isOpen, onClose, itemId }: ItemDetailModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<SelectedModifiers>({});
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [relatedItems, setRelatedItems] = useState<MenuItem[]>([]);

  // Fetch item details when itemId changes
  useEffect(() => {
    if (!itemId || !isOpen) {
      setItem(null);
      setQuantity(1);
      setSelectedModifiers({});
      setSpecialInstructions('');
      return;
    }

    const fetchItemDetails = async () => {
      try {
        setLoading(true);
        // Fetch menu items and find the one we need
        const response = await apiClient.getGuestMenu({ limit: 100 });
        const items = response.items || response.data || [];
        const foundItem = items.find((i: MenuItem) => i.id === itemId);

        if (foundItem) {
          setItem(foundItem);

          // Initialize selected modifiers with defaults for required groups
          const initialModifiers: SelectedModifiers = {};
          if (foundItem.modifierGroups) {
            foundItem.modifierGroups.forEach((group: ModifierGroup) => {
              if (
                group.isRequired &&
                group.options.length > 0 &&
                group.selectionType === 'single'
              ) {
                initialModifiers[group.id] = [group.options[0].id];
              } else {
                initialModifiers[group.id] = [];
              }
            });
          }
          setSelectedModifiers(initialModifiers);

          // Fetch related items from same category
          if (foundItem.category?.id) {
            const relatedResponse = await apiClient.getGuestMenu({
              categoryId: foundItem.category.id,
              limit: 5,
            });
            const related = (relatedResponse.items || relatedResponse.data || [])
              .filter((i: MenuItem) => i.id !== itemId)
              .slice(0, 3);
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
  }, [itemId, isOpen]);

  if (!isOpen) return null;

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!item) return 0;

    let total = Number(item.price) * quantity;

    // Add modifier prices
    Object.entries(selectedModifiers).forEach(([groupId, optionIds]) => {
      const group = item.modifierGroups?.find((g) => g.id === groupId);
      if (group) {
        optionIds.forEach((optionId) => {
          const option = group.options.find((o) => o.id === optionId);
          if (option) {
            total += Number(option.priceAdjustment) * quantity;
          }
        });
      }
    });

    return total;
  };

  // Handle modifier selection
  const handleModifierChange = (
    groupId: string,
    optionId: string,
    selectionType: 'single' | 'multiple'
  ) => {
    setSelectedModifiers((prev) => {
      const current = prev[groupId] || [];

      if (selectionType === 'single') {
        return { ...prev, [groupId]: [optionId] };
      } else {
        // Multiple selection
        if (current.includes(optionId)) {
          return { ...prev, [groupId]: current.filter((id) => id !== optionId) };
        } else {
          return { ...prev, [groupId]: [...current, optionId] };
        }
      }
    });
  };

  // Handle add to cart
  const handleAddToCart = () => {
    if (!item) return;

    // Create cart item modifiers from selectedModifiers
    const cartModifiers: any[] = [];
    Object.entries(selectedModifiers).forEach(([groupId, optionIds]) => {
      const group = item.modifierGroups?.find((g) => g.id === groupId);
      if (group) {
        optionIds.forEach((optionId) => {
          const option = group.options.find((o) => o.id === optionId);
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

    toast.success(`Đã thêm ${quantity}x ${item.name} vào giỏ hàng`);
    // Close modal after adding
    onClose();
  };

  const getItemImage = (menuItem: MenuItem) =>
    menuItem.primaryPhoto || menuItem.imageUrl || 'https://placehold.co/600x400';

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-inter md:p-8">
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex h-[850px] max-h-[90vh] w-full max-w-[400px] flex-col overflow-hidden rounded-xl bg-background-light shadow-2xl ring-1 ring-black/5 dark:bg-background-dark">
        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="size-10 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
          </div>
        ) : item ? (
          <>
            <div className="no-scrollbar relative flex-1 overflow-y-auto bg-background-light pb-36 dark:bg-background-dark">
              {/* Header Image */}
              <div className="group relative h-72 w-full">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${getItemImage(item)}')`,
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
                {item.status !== 'available' && (
                  <div className="absolute bottom-4 left-4 rounded-lg bg-gray-900/80 px-3 py-1.5 text-sm font-bold text-white backdrop-blur-sm">
                    {item.status === 'sold_out' ? 'Hết món' : 'Không có sẵn'}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-8 px-5 py-6">
                {/* Title & Info */}
                <div className="flex flex-col gap-3 border-b border-gray-200 pb-6 dark:border-white/10">
                  <div className="flex items-start justify-between gap-4">
                    <h1 className="text-2xl font-bold leading-tight text-[#181411] dark:text-white">
                      {item.name}
                    </h1>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.prepTimeMinutes && (
                      <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                        <span className="material-symbols-outlined text-base">schedule</span>
                        {item.prepTimeMinutes} phút
                      </div>
                    )}
                    {item.category && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        • {item.category.name}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <span className="text-xl font-bold text-primary-orange">
                      {Number(item.price).toLocaleString()}đ
                    </span>
                    <div className="flex gap-2">
                      {item.isChefRecommended && (
                        <div className="flex h-6 items-center justify-center rounded-full bg-orange-100 px-3 dark:bg-orange-900/30">
                          <span className="text-xs font-bold uppercase tracking-wide text-primary-orange">
                            Đề xuất
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#666666] dark:text-gray-400">
                    {item.description}
                  </p>
                </div>

                {/* Modifier Groups */}
                {item.modifierGroups && item.modifierGroups.length > 0 && (
                  <div className="flex flex-col gap-6">
                    {item.modifierGroups.map((group) => (
                      <div key={group.id} className="flex flex-col gap-3">
                        <div className="flex items-end justify-between">
                          <h3 className="text-lg font-bold text-[#181411] dark:text-white">
                            {group.name}
                          </h3>
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-medium ${
                              group.isRequired
                                ? 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                : 'text-gray-500 dark:text-gray-400'
                            }`}
                          >
                            {group.isRequired ? 'Bắt buộc' : 'Tùy chọn'}
                          </span>
                        </div>
                        <div className="flex flex-col gap-3">
                          {group.options.map((option) => (
                            <label key={option.id} className="group relative cursor-pointer">
                              <input
                                className="peer sr-only"
                                type={group.selectionType === 'single' ? 'radio' : 'checkbox'}
                                name={`modifier-${group.id}`}
                                checked={selectedModifiers[group.id]?.includes(option.id) || false}
                                onChange={() =>
                                  handleModifierChange(group.id, option.id, group.selectionType)
                                }
                              />
                              <div className="flex items-center justify-between rounded-[12px] border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-primary-orange/50 peer-checked:border-primary-orange peer-checked:bg-orange-50/50 peer-checked:shadow-md peer-checked:ring-1 peer-checked:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:peer-checked:bg-primary-orange/10">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`flex h-5 w-5 items-center justify-center ${group.selectionType === 'single' ? 'rounded-full' : 'rounded-[6px]'} border-2 border-gray-300 transition-all peer-checked:border-primary-orange peer-checked:bg-primary-orange dark:border-gray-500`}
                                  >
                                    {selectedModifiers[group.id]?.includes(option.id) && (
                                      <span className="material-symbols-outlined text-white text-sm">
                                        check
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                    {option.name}
                                  </span>
                                </div>
                                {option.priceAdjustment !== 0 && (
                                  <span className="text-sm font-bold text-primary-orange">
                                    {option.priceAdjustment > 0 ? '+' : ''}
                                    {Number(option.priceAdjustment).toLocaleString()}đ
                                  </span>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Special Instructions */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-lg font-bold text-[#181411] dark:text-white">
                    Ghi chú đặc biệt
                  </h3>
                  <div className="relative">
                    <textarea
                      className="min-h-[100px] w-full resize-none rounded-[12px] border border-gray-200 bg-white p-4 text-gray-800 shadow-sm transition-all placeholder:text-gray-400 focus:border-primary-orange focus:ring-1 focus:ring-primary-orange dark:border-gray-700 dark:bg-surface-dark dark:text-white dark:focus:border-primary-orange sm:text-sm"
                      placeholder="Dị ứng thực phẩm, yêu cầu đặc biệt... (ví dụ: Không hành)"
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                    />
                  </div>
                </div>

                {/* Related Items */}
                {relatedItems.length > 0 && (
                  <div className="mt-4 flex flex-col gap-4 pb-6">
                    <h3 className="text-lg font-bold text-[#181411] dark:text-white">
                      Món liên quan
                    </h3>
                    <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4">
                      {relatedItems.map((relatedItem) => (
                        <div
                          key={relatedItem.id}
                          onClick={() => {
                            setItem(null);
                            setTimeout(() => {
                              // Re-fetch with new item
                              window.dispatchEvent(
                                new CustomEvent('openItemDetail', { detail: relatedItem.id })
                              );
                            }, 100);
                          }}
                          className="group flex w-[150px] min-w-[150px] cursor-pointer flex-col gap-2 rounded-[16px] bg-white p-2.5 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-lg dark:bg-surface-dark dark:ring-white/5"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden rounded-[12px]">
                            <div
                              className="h-full w-full bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
                              style={{ backgroundImage: `url('${getItemImage(relatedItem)}')` }}
                            />
                          </div>
                          <div className="flex flex-col px-1 pb-1">
                            <h4 className="truncate text-xs font-bold text-gray-900 dark:text-white">
                              {relatedItem.name}
                            </h4>
                            <div className="mt-1 flex items-center justify-between">
                              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                                {Number(relatedItem.price).toLocaleString()}đ
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="absolute bottom-0 left-0 z-20 w-full border-t border-gray-100 bg-white p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] dark:border-gray-800 dark:bg-[#1f1610]">
              <div className="flex items-center gap-4">
                <div className="flex h-14 items-center rounded-[12px] bg-gray-100 px-2 ring-1 ring-black/5 dark:bg-surface-dark dark:ring-white/5">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-full w-10 items-center justify-center text-gray-600 transition-transform active:scale-90 hover:text-primary-orange dark:text-gray-300"
                  >
                    <span className="material-symbols-outlined font-bold">remove</span>
                  </button>
                  <span className="w-8 text-center text-lg font-bold text-[#181411] dark:text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-full w-10 items-center justify-center text-gray-600 transition-transform active:scale-90 hover:text-primary-orange dark:text-gray-300"
                  >
                    <span className="material-symbols-outlined font-bold">add</span>
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={item.status !== 'available'}
                  className="flex h-14 flex-1 items-center justify-between rounded-[12px] bg-primary-orange px-6 font-bold text-white shadow-xl shadow-orange-500/20 transition-colors active:scale-[0.98] hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-base tracking-wide">Thêm vào giỏ</span>
                  <span className="text-base tracking-wide">
                    {calculateTotalPrice().toLocaleString()}đ
                  </span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-neutral-500">Không tìm thấy món ăn</p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
