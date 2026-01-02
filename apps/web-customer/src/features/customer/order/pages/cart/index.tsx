import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { paths } from '@/features/customer';
import { useCart } from '@/providers/cart-context';
import { useTableSession } from '@/providers/table-session-context';
import { apiClient } from '@/services/api-client';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, totalItems, subtotal, getItemTotal } = useCart();
  const { session } = useTableSession();

  const handleCreateOrder = async () => {
    if (items.length === 0) return;

    try {
      const orderData = {
        tableId: session?.tableId,
        items: items.map(item => ({
          itemId: item.itemId,
          quantity: item.quantity,
          price: item.price,
          modifiers: item.modifiers,
          specialInstructions: item.specialInstructions,
        })),
        notes: '', // General note if implemented
      };

      const response = await apiClient.createOrder(orderData);
      
      toast.success('Đã gửi gọi món thành công!');
      clearCart();
      
      // Navigate to tracking
      if (response && response.id) {
         // Store order ID in session or pass via state
         localStorage.setItem('activeOrderId', response.id);
         navigate(paths.order.tracking);
      } else {
         navigate(paths.order.tracking);
      }
    } catch (error) {
      console.error('Failed to create order:', error);
      toast.error('Có lỗi xảy ra khi gửi món. Vui lòng thử lại.');
    }
  };

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-gray-100 py-8 font-display dark:bg-gray-900">
        {/* Mobile Simulator Container */}
        <div className="box-content relative flex h-[850px] w-full max-w-[400px] flex-col overflow-hidden rounded-[2rem] border-[8px] border-white bg-background-light shadow-2xl dark:border-gray-800 dark:bg-background-dark">
          {/* Header */}
          <header className="z-10 flex flex-none items-center justify-between border-b border-[#f0ebe8] bg-white px-5 py-4 dark:border-[#3a3532] dark:bg-card-dark">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center justify-center rounded-full p-1 text-[#181411] transition-colors hover:bg-gray-100 dark:text-white dark:hover:bg-gray-700"
              >
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <h2 className="text-lg font-bold leading-tight text-[#181411] dark:text-white">
                Giỏ hàng ({totalItems})
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {session?.tableNumber && (
                <div className="rounded-lg bg-primary-orange/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-orange">
                  Bàn {session.tableNumber}
                </div>
              )}
              <div
                className="size-8 rounded-full border border-gray-200 bg-cover bg-center bg-no-repeat dark:border-gray-700"
                style={{
                  backgroundImage:
                    'url("https://placehold.co/100x100")',
                }}
              />
            </div>
          </header>

          {/* Main Scrollable Content */}
          <main className="flex-1 overflow-y-auto pb-32">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <div className="size-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-4xl text-neutral-400">shopping_cart_off</span>
                </div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">Giỏ hàng trống</h3>
                <p className="text-neutral-500 dark:text-neutral-400 mb-6">Chưa có món nào được thêm vào giỏ hàng của bạn.</p>
                <button
                  onClick={() => navigate(paths.menu)}
                  className="rounded-xl bg-primary-orange px-6 py-3 font-bold text-white shadow-lg transition-transform active:scale-95"
                >
                  Xem thực đơn
                </button>
              </div>
            ) : (
              <>
                {/* Items List */}
                <div className="flex flex-col gap-4 p-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3 rounded-xl border border-transparent bg-white p-3 shadow-sm dark:border-[#3a3532] dark:bg-card-dark">
                      <div
                        className="size-[72px] shrink-0 rounded-lg bg-cover bg-center bg-no-repeat"
                        style={{
                          backgroundImage: `url('${item.imageUrl || 'https://placehold.co/200x200'}')`,
                        }}
                      />
                      <div className="flex flex-1 flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-start justify-between">
                            <p className="text-base font-bold leading-tight text-[#181411] line-clamp-1 dark:text-white">
                              {item.name}
                            </p>
                            <p className="text-base font-bold text-[#181411] dark:text-white">
                              {getItemTotal(item).toLocaleString()}đ
                            </p>
                          </div>
                          {/* Modifiers & Notes */}
                          <div className="mt-1 flex flex-col gap-0.5">
                            {item.modifiers.map((mod, idx) => (
                              <p key={idx} className="text-xs font-normal leading-normal text-[#8c725f] dark:text-gray-400">
                                + {mod.optionName}
                              </p>
                            ))}
                            {item.specialInstructions && (
                              <p className="text-xs italic text-gray-500 dark:text-gray-500">
                                "{item.specialInstructions}"
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <button 
                            onClick={() => removeItem(item.id)}
                            className="text-xs font-medium text-red-500 hover:text-red-600"
                          >
                            Xóa
                          </button>
                          <div className="flex items-center gap-3 rounded-lg bg-[#f8f7f5] px-2 py-1 dark:bg-[#332d29]">
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white"
                            >
                              <span className="material-symbols-outlined text-sm">remove</span>
                            </button>
                            <span className="w-4 text-center text-sm font-semibold text-[#181411] dark:text-white">
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white"
                            >
                              <span className="material-symbols-outlined text-sm">add</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* General Order Note */}
                <div className="px-4 pb-4">
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-semibold leading-normal text-[#181411] dark:text-white">
                      Ghi chú đơn hàng
                    </span>
                    <textarea
                      className="w-full resize-none rounded-xl border border-[#e6dfdb] bg-white p-3 text-sm font-normal text-[#181411] transition-all placeholder:text-[#8c725f] focus:border-primary-orange focus:ring-1 focus:ring-primary-orange dark:border-[#3a3532] dark:bg-card-dark dark:text-white dark:placeholder:text-gray-500"
                      placeholder="Ghi chú thêm cho nhà bếp..."
                      rows={3}
                    />
                  </label>
                </div>

                {/* Order Summary */}
                <div className="mb-4 px-4">
                  <div className="flex flex-col gap-3 rounded-xl border border-transparent bg-white p-4 shadow-sm dark:border-[#3a3532] dark:bg-card-dark">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#8c725f] dark:text-gray-400">Tạm tính</span>
                      <span className="font-medium text-[#181411] dark:text-white">{subtotal.toLocaleString()}đ</span>
                    </div>
                    {/* <div className="flex items-center justify-between text-sm">
                      <span className="text-[#8c725f] dark:text-gray-400">Thuế (8%)</span>
                      <span className="font-medium text-[#181411] dark:text-white">{tax.toLocaleString()}đ</span>
                    </div> */}
                    <div className="h-px w-full bg-[#f0ebe8] dark:bg-[#3a3532]" />
                    <div className="flex items-center justify-between text-lg">
                      <span className="font-bold text-[#181411] dark:text-white">Tổng cộng</span>
                      {/* Using subtotal as total for now if tax is inclusive or omitted */}
                      <span className="font-bold text-[#181411] dark:text-white">
                        {subtotal.toLocaleString()}đ
                      </span>
                    </div>
                    <p className="text-xs text-center text-gray-400 mt-1">
                      Giá chưa bao gồm VAT
                    </p>
                  </div>
                </div>
              </>
            )}
          </main>

          {/* Fixed Footer Actions */}
          {items.length > 0 && (
            <footer className="z-20 flex w-full flex-col gap-3 border-t border-[#f0ebe8] bg-white p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] dark:border-[#3a3532] dark:bg-card-dark">
              <button
                onClick={handleCreateOrder}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-primary-orange text-base font-bold leading-normal tracking-wide text-white shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98] hover:bg-orange-600"
              >
                Gửi món • {subtotal.toLocaleString()}đ
              </button>
              <button
                onClick={() => navigate(paths.menu)}
                className="flex h-10 w-full items-center justify-center rounded-xl bg-transparent text-sm font-semibold leading-normal text-[#8c725f] transition-colors hover:text-primary-orange dark:text-gray-400 dark:hover:text-primary-orange"
              >
                Tiếp tục gọi món
              </button>
            </footer>
          )}
        </div>
      </div>
    </>
  );
}
