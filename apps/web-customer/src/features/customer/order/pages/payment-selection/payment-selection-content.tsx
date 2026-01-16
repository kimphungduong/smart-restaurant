import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PaymentMethod, useInitiatePayment } from '@/api/payment.api';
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

export function PaymentSelectionContent() {
  const navigate = useNavigate();
  const { session } = useTableSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const initiatePayment = useInitiatePayment();

  useEffect(() => {
    const fetchOrder = async () => {
      const orderId = localStorage.getItem('activeOrderId');
      if (!orderId) {
        setLoading(false);
        toast.error('Không tìm thấy đơn hàng');
        navigate(paths.menu);
        return;
      }

      try {
        const data = await apiClient.getOrder(orderId);
        setOrder(data);
      } catch (error) {
        console.error('Failed to fetch order:', error);
        toast.error('Không thể tải thông tin đơn hàng');
        navigate(paths.menu);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [navigate]);

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setShowConfirmDialog(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedMethod || !order) return;

    setShowConfirmDialog(false);

    try {
      const subtotal = Number(order.totalAmount);
      const serviceCharge = subtotal * 0.05;
      const grandTotal = subtotal + serviceCharge;

      const result = await initiatePayment.mutateAsync({
        variables: {
          method: selectedMethod,
          orderId: order.id,
          amount: grandTotal,
          currency: 'VND',
          description: `Thanh toán đơn hàng ${order.id}`,
          redirectUrl: `${window.location.origin}${paths.order.paymentResult}`,
        },
      });

      if (selectedMethod === 'CASH') {
        // For CASH payment, navigate to confirmation page
        navigate(
          `${paths.order.paymentResult}?transactionId=${result.data.transactionId}&status=success`
        );
      } else if (selectedMethod === 'MOMO') {
        // For MOMO, redirect to payment URL
        if (result.data.paymentUrl) {
          window.location.href = result.data.paymentUrl;
        } else {
          toast.error('Không thể tạo liên kết thanh toán MOMO');
        }
      }
    } catch (error) {
      console.error('Payment initiation failed:', error);
      toast.error('Không thể khởi tạo thanh toán. Vui lòng thử lại');
    }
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

  const subtotal = Number(order.totalAmount);
  const serviceCharge = subtotal * 0.05;
  const grandTotal = subtotal + serviceCharge;

  const paymentMethods: Array<{
    id: PaymentMethod;
    name: string;
    icon: string;
    description: string;
  }> = [
    {
      id: 'CASH',
      name: 'Tiền mặt',
      icon: 'payments',
      description: 'Thanh toán trực tiếp tại quầy',
    },
    {
      id: 'MOMO',
      name: 'Ví MoMo',
      icon: 'account_balance_wallet',
      description: 'Thanh toán qua ví điện tử MoMo',
    },
  ];

  return (
    <>
      <div className="min-h-screen bg-gray-50 font-display dark:bg-gray-900">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col bg-white dark:bg-gray-800">
          <MenuHeader showBack={true} title="Chọn phương thức thanh toán" />

          <div className="flex-1 overflow-x-hidden overflow-y-auto scrollbar-hide">
            {/* Order Summary */}
            <div className="border-b border-gray-100 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Tổng đơn hàng</h2>
                {session?.tableNumber && (
                  <span className="rounded-full bg-primary-orange/10 px-3 py-1 text-xs font-bold text-primary-orange">
                    Bàn {session.tableNumber}
                  </span>
                )}
              </div>
              <div className="mt-4 space-y-2">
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
                <div className="flex justify-between border-t border-gray-100 pt-2 dark:border-gray-800">
                  <span className="text-base font-bold text-gray-900 dark:text-white">
                    Tổng cộng
                  </span>
                  <span className="text-lg font-bold text-primary-orange">
                    {grandTotal.toLocaleString()} ₫
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="px-5 py-6">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                Chọn phương thức thanh toán
              </h3>
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => handlePaymentMethodSelect(method.id)}
                    className="group w-full rounded-xl border border-gray-200 bg-white p-4 text-left transition-all hover:border-primary-orange hover:shadow-md dark:border-gray-700 dark:bg-gray-700 dark:hover:border-primary-orange"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex size-12 items-center justify-center rounded-full bg-gray-50 text-gray-600 transition-colors group-hover:bg-primary-orange/10 group-hover:text-primary-orange dark:bg-gray-800 dark:text-gray-400">
                        <span className="material-symbols-outlined text-2xl">{method.icon}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-base font-bold text-gray-900 dark:text-white">
                          {method.name}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {method.description}
                        </p>
                      </div>
                      <span className="material-symbols-outlined text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-primary-orange">
                        chevron_right
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && selectedMethod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                <span className="material-symbols-outlined text-2xl">
                  {selectedMethod === 'CASH' ? 'payments' : 'account_balance_wallet'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Xác nhận thanh toán
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedMethod === 'CASH' ? 'Tiền mặt' : 'Ví MoMo'}
                </p>
              </div>
            </div>
            <div className="mb-6 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Tổng thanh toán</span>
                <span className="text-lg font-bold text-primary-orange">
                  {grandTotal.toLocaleString()} ₫
                </span>
              </div>
            </div>
            {selectedMethod === 'CASH' && (
              <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                Vui lòng thanh toán tại quầy sau khi hoàn tất đơn hàng.
              </p>
            )}
            {selectedMethod === 'MOMO' && (
              <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                Bạn sẽ được chuyển đến ứng dụng MoMo để hoàn tất thanh toán.
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmPayment}
                disabled={initiatePayment.isPending}
                className="flex-1 rounded-xl bg-primary-orange px-4 py-3 font-bold text-white transition-all hover:bg-primary-orange/90 disabled:opacity-50"
              >
                {initiatePayment.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                    Đang xử lý...
                  </span>
                ) : (
                  'Xác nhận'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
