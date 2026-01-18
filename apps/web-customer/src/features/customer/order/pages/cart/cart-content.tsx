import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { app } from '@/config';
import { paths } from '@/features/customer';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/providers/cart-context';
import { useTableSession } from '@/providers/table-session-context';
import { apiClient } from '@/services/api-client';
import { MenuHeader } from '../../../menu/pages/menu/components/menu-header';

export function CartContent() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { items, updateQuantity, removeItem, clearCart, subtotal, getItemTotal } = useCart();
  const { session, refreshActiveOrder } = useTableSession();
  const { isAuthenticated, user } = useAuth();

  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate VAT (10%)
  const VAT_RATE = 0.1;
  const vatAmount = Math.round(subtotal * VAT_RATE);
  const grandTotal = subtotal + vatAmount;

  const handleCreateOrder = async () => {
    if (items.length === 0) return;

    // Check authentication - redirect to login if not logged in
    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để gọi món');
      navigate(`${paths.auth.login}?${app.redirectQueryParamName}=${pathname}`);
      return;
    }

    try {
      setIsSubmitting(true);
      const orderData = {
        tableId: session?.tableId,
        userId: user?.id, // Link order to logged-in customer
        items: items.map((item) => ({
          itemId: item.itemId,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          modifiers: item.modifiers,
          specialInstructions: item.specialInstructions,
        })),
        notes: orderNotes,
      };

      console.log('📤 [Cart] Creating order with data:', orderData);
      const response = await apiClient.createOrder(orderData);
      console.log('✅ [Cart] Order created successfully:', response);

      // Refresh active order in session context
      await refreshActiveOrder();

      toast.success('Đơn hàng đã được gửi! Đang chờ nhân viên xác nhận...');
      clearCart();

      if (response && response.id) {
        console.log('💾 [Cart] Saving activeOrderId to localStorage:', response.id);
        localStorage.setItem('activeOrderId', response.id);
        navigate(paths.order.tracking);
      } else {
        console.warn('⚠️ [Cart] Response does not have id, navigating to tracking anyway');
        navigate(paths.order.tracking);
      }
    } catch (error) {
      console.error('❌ [Cart] Failed to create order:', error);
      toast.error('Có lỗi xảy ra khi gửi món. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50/30 to-gray-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <MenuHeader showBack={true} title="Giỏ hàng" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">Giỏ hàng</h1>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="flex flex-col items-center justify-center py-20">
            <div className="mb-6 flex size-32 items-center justify-center rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700">
              <span className="material-symbols-outlined text-6xl text-gray-400">
                shopping_cart_off
              </span>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
              Giỏ hàng trống
            </h2>
            <p className="mb-8 text-gray-500 dark:text-gray-400">
              Chưa có món nào được thêm vào giỏ hàng của bạn.
            </p>
            <button
              onClick={() => navigate(paths.menu)}
              className="flex items-center gap-2 rounded-xl bg-primary-orange px-8 py-4 font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:bg-orange-600 hover:shadow-xl hover:shadow-orange-500/40 active:scale-[0.98]"
            >
              <span className="material-symbols-outlined">restaurant_menu</span>
              Xem thực đơn
            </button>
          </div>
        ) : (
          /* Cart with Items - Desktop Layout */
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Cart Items */}
            <div className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Món đã chọn</h2>
                <button
                  onClick={() => clearCart()}
                  className="text-sm font-medium text-red-500 transition-colors hover:text-red-600"
                >
                  Xóa tất cả
                </button>
              </div>

              {/* Items Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-orange/30 hover:shadow-lg dark:border-gray-800 dark:bg-gray-800/50"
                  >
                    <div className="flex gap-4">
                      {/* Image */}
                      <div
                        className="size-24 shrink-0 rounded-xl bg-cover bg-center bg-no-repeat shadow-md"
                        style={{
                          backgroundImage: `url('${item.imageUrl || 'https://placehold.co/200x200'}')`,
                        }}
                      />

                      {/* Info */}
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900 line-clamp-1 dark:text-white">
                            {item.name}
                          </h3>
                          {/* Modifiers */}
                          <div className="mt-1 flex flex-wrap gap-1">
                            {item.modifiers.map((mod, idx) => (
                              <span
                                key={idx}
                                className="rounded-md bg-orange-50 px-2 py-0.5 text-xs text-primary-orange dark:bg-orange-900/30"
                              >
                                +{mod.optionName}
                              </span>
                            ))}
                          </div>
                          {item.specialInstructions && (
                            <p className="mt-1 text-xs italic text-gray-500 line-clamp-1">
                              "{item.specialInstructions}"
                            </p>
                          )}
                        </div>

                        {/* Price & Quantity */}
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-lg font-bold text-primary-orange">
                            {getItemTotal(item).toLocaleString()}đ
                          </span>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2 rounded-full bg-gray-100 p-1 dark:bg-gray-700">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="flex size-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition-colors hover:bg-primary-orange hover:text-white dark:bg-gray-600 dark:text-white dark:hover:bg-primary-orange"
                            >
                              <span className="material-symbols-outlined text-lg">remove</span>
                            </button>
                            <span className="w-8 text-center font-bold text-gray-900 dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="flex size-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition-colors hover:bg-primary-orange hover:text-white dark:bg-gray-600 dark:text-white dark:hover:bg-primary-orange"
                            >
                              <span className="material-symbols-outlined text-lg">add</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-red-50 text-red-500 opacity-0 transition-all hover:bg-red-100 group-hover:opacity-100 dark:bg-red-900/30 dark:hover:bg-red-900/50"
                    >
                      <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Order Note */}
              <div className="mt-6">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
                    Ghi chú đơn hàng
                  </span>
                  <textarea
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="w-full resize-none rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-900 transition-all placeholder:text-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    placeholder="Ghi chú thêm cho nhà bếp..."
                    rows={3}
                  />
                </label>
              </div>
            </div>

            {/* Right Column - Order Summary (Sticky) */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                {/* Invoice Header */}
                <div className="border-b border-dashed border-gray-300 bg-gradient-to-r from-primary-orange to-orange-500 px-6 py-4 dark:border-gray-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white">Hóa đơn tạm tính</h3>
                      <p className="text-xs text-orange-100">Smart Restaurant</p>
                    </div>
                    {session?.tableNumber && (
                      <div className="rounded-lg bg-white/20 px-3 py-1.5 text-sm font-bold text-white">
                        Bàn {session.tableNumber}
                      </div>
                    )}
                  </div>
                </div>

                {/* Invoice Body */}
                <div className="p-6">
                  {/* Items List - Invoice Style */}
                  <div className="mb-4">
                    <div className="mb-2 grid grid-cols-12 gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      <span className="col-span-6">Món</span>
                      <span className="col-span-2 text-center">SL</span>
                      <span className="col-span-4 text-right">Thành tiền</span>
                    </div>
                    <div className="h-px bg-gray-200 dark:bg-gray-700" />
                  </div>

                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="grid grid-cols-12 gap-2 text-sm">
                        <div className="col-span-6">
                          <p className="font-medium text-gray-900 line-clamp-1 dark:text-white">
                            {item.name}
                          </p>
                          {item.modifiers.length > 0 && (
                            <p className="text-xs text-gray-400 line-clamp-1">
                              {item.modifiers.map((m) => m.optionName).join(', ')}
                            </p>
                          )}
                        </div>
                        <span className="col-span-2 text-center font-medium text-gray-600 dark:text-gray-300">
                          x{item.quantity}
                        </span>
                        <span className="col-span-4 text-right font-semibold text-gray-900 dark:text-white">
                          {getItemTotal(item).toLocaleString()}đ
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Divider */}
                  <div className="my-4 border-t border-dashed border-gray-300 dark:border-gray-600" />

                  {/* Subtotals */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Tạm tính</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {subtotal.toLocaleString()}đ
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Phí dịch vụ</span>
                      <span className="font-medium text-green-600">Miễn phí</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 dark:text-gray-400">VAT (10%)</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {vatAmount.toLocaleString()}đ
                      </span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="mt-4 border-t-2 border-gray-900 pt-4 dark:border-gray-300">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        TỔNG CỘNG
                      </span>
                      <span className="text-2xl font-bold text-primary-orange">
                        {grandTotal.toLocaleString()}đ
                      </span>
                    </div>
                    <p className="mt-1 text-right text-xs text-gray-400">Đã bao gồm VAT</p>
                  </div>

                  {/* Order Process Info */}
                  <div className="mt-4 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-lg text-blue-600 dark:text-blue-400">
                        info
                      </span>
                      <div className="flex-1">
                        <p className="text-xs font-medium text-blue-900 dark:text-blue-200">
                          Quy trình đặt món:
                        </p>
                        <p className="mt-1 text-xs text-blue-700 dark:text-blue-300">
                          1. Gửi yêu cầu → 2. Nhân viên xác nhận → 3. Bếp chế biến → 4. Phục vụ
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoice Footer - Actions */}
                <div className="border-t border-dashed border-gray-300 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-900/50">
                  <button
                    onClick={handleCreateOrder}
                    disabled={isSubmitting}
                    className="mb-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-orange to-orange-500 font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-xl hover:shadow-orange-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <>
                        <span className="material-symbols-outlined">send</span>
                        Gửi yêu cầu gọi món
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => navigate(paths.menu)}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-gray-600 transition-colors hover:text-primary-orange dark:text-gray-400 dark:hover:text-primary-orange"
                  >
                    <span className="material-symbols-outlined text-lg">add_circle</span>
                    Thêm món khác
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
