import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { paths } from '@/features/customer';
import { useTableSession } from '@/providers/table-session-context';
import { apiClient } from '@/services/api-client';
import { MenuHeader } from '../../../menu/pages/menu/components/menu-header';

interface OrderItem {
  id: string;
  menuItem?: {
    name: string;
    imageUrl?: string;
  };
  quantity: number;
  price: number;
  modifiers: any[];
  notes?: string;
}

interface Order {
  id: string;
  tableId?: string;
  status: string;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export function CheckoutContent() {
  const navigate = useNavigate();
  const { session } = useTableSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      const orderId = localStorage.getItem('activeOrderId');
      if (!orderId) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiClient.getOrder(orderId);
        setOrder(data);
      } catch (error) {
        console.error('Failed to fetch order:', error);
        toast.error('Không thể tải thông tin đơn hàng');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, []);

  const handlePayment = () => {
    navigate(paths.order.paymentSelection);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="size-10 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-gray-100 p-4 text-center dark:bg-gray-900">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
          Không tìm thấy đơn hàng
        </h2>
        <button
          onClick={() => navigate(paths.menu)}
          className="rounded-xl bg-primary-orange px-6 py-3 font-bold text-white shadow-lg"
        >
          Trở về thực đơn
        </button>
      </div>
    );
  }

  // Check if order is ready for payment (must be served or completed)
  if (order.status !== 'served' && order.status !== 'completed') {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-gray-100 p-4 text-center dark:bg-gray-900">
        <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/20">
          <span className="material-symbols-outlined text-5xl text-primary-orange">schedule</span>
        </div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
          Đơn hàng chưa sẵn sàng
        </h2>
        <p className="max-w-md text-gray-600 dark:text-gray-400">
          Vui lòng chờ món ăn được phục vụ trước khi thanh toán.
        </p>
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => navigate(paths.order.tracking)}
            className="rounded-xl bg-primary-orange px-6 py-3 font-bold text-white shadow-lg"
          >
            Xem trạng thái đơn
          </button>
          <button
            onClick={() => navigate(paths.menu)}
            className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-bold text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            Trở về thực đơn
          </button>
        </div>
      </div>
    );
  }

  const subtotal = Number(order.totalAmount);
  const serviceCharge = subtotal * 0.05;
  const grandTotal = subtotal + serviceCharge;

  return (
    <>
      <div className="min-h-screen bg-gray-50 font-display dark:bg-gray-900">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col bg-white dark:bg-gray-800">
          <MenuHeader showBack={true} title="Thanh toán" />

          <div className="flex-1 overflow-x-hidden overflow-y-auto">
            <div className="border-b border-gray-200 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Thanh toán</h1>
                {session?.tableNumber && (
                  <span className="rounded-full bg-primary-orange/10 px-3 py-1 text-xs font-bold text-primary-orange">
                    Bàn {session.tableNumber}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-6 px-5 py-6">
              {order.items.map((item) => (
                <div key={item.id} className="group flex w-full items-start gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700">
                    <img
                      alt={item.menuItem?.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      src={item.menuItem?.imageUrl || 'https://placehold.co/100x100'}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center pt-0.5">
                    <h3 className="truncate text-sm font-bold leading-tight text-gray-900 dark:text-white">
                      {item.menuItem?.name || 'Món ăn'}
                    </h3>
                    <div className="mt-1 flex flex-col gap-0.5">
                      {item.modifiers?.map((mod, idx) => (
                        <p key={idx} className="truncate text-xs text-gray-500 dark:text-gray-400">
                          + {mod.optionName}
                        </p>
                      ))}
                      {item.notes && (
                        <p className="truncate text-xs italic text-gray-500 dark:text-gray-400">
                          "{item.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
                    <span className="tabular-nums text-sm font-bold text-gray-900 dark:text-white">
                      {Number(item.price).toLocaleString()} ₫
                    </span>
                    <span className="tabular-nums rounded-md bg-primary-orange/10 px-2 py-0.5 text-[10px] font-bold text-primary-orange dark:bg-primary-orange/20">
                      x{item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mx-5 h-px bg-gray-200 dark:bg-gray-700"></div>
            <div className="space-y-3 p-5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Tạm tính</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {subtotal.toLocaleString()} ₫
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Phí dịch vụ (5%)</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {serviceCharge.toLocaleString()} ₫
                </span>
              </div>
              <div className="flex justify-between pt-3 text-base">
                <span className="font-bold text-gray-900 dark:text-white">Tổng cộng</span>
                <span className="text-lg font-bold text-primary-orange">
                  {grandTotal.toLocaleString()} ₫
                </span>
              </div>
            </div>
            <div className="h-2 bg-gray-50 dark:bg-gray-900"></div>
            <div className="p-5 pb-32">
              <p className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                Phương thức thanh toán
              </p>
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-primary-orange bg-primary-orange/5 p-3 transition-all">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-500 text-white">
                    <div className="absolute inset-0 bg-blue-500"></div>
                    <span className="relative text-[10px] font-bold tracking-tighter">ZALO</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">ZaloPay</p>
                    <p className="text-xs text-gray-500">Nhanh chóng & Bảo mật</p>
                  </div>
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-orange">
                    <span className="material-symbols-outlined text-xs font-bold text-white">
                      check
                    </span>
                  </div>
                  <input defaultChecked className="hidden" name="payment" type="radio" />
                </label>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-white p-3 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-600 text-white">
                    <span className="material-symbols-outlined">payments</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      Thanh toán tại quầy
                    </p>
                    <p className="text-xs text-gray-500">Tiền mặt hoặc thẻ</p>
                  </div>
                  <div className="h-5 w-5 rounded-full border border-gray-300 dark:border-gray-600"></div>
                  <input className="hidden" name="payment" type="radio" />
                </label>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 z-20 w-full border-t border-gray-100 bg-white p-5 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] dark:border-gray-800 dark:bg-[#1a120b]">
            <div className="mb-3 flex items-end justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Tổng thanh toán
              </span>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  {grandTotal.toLocaleString()} ₫
                </span>
              </div>
            </div>
            <button
              onClick={handlePayment}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-orange py-3.5 font-bold text-white shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98] hover:bg-orange-600"
            >
              <span>Thanh toán với ZaloPay</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
