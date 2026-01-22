import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { MenuHeader } from '@/pages/menu/menu/components/menu-header';
import { paths } from '@/routes';
import { apiClient } from '@/services/api-client';
import { socketService } from '@/services/socket.service';

interface OrderItem {
  id: string;
  name: string;
  menuItem?: {
    name: string;
    imageUrl?: string;
  };
  quantity: number;
  price: number;
  modifiers: any[];
  notes?: string;
  status: string;
}

interface Order {
  id: string;
  tableId?: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export function TrackingContent() {
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      const orderId = localStorage.getItem('activeOrderId');
      console.log('🔍 [Tracking] Fetching order with ID:', orderId);

      if (!orderId) {
        console.warn('⚠️ [Tracking] No activeOrderId found in localStorage');
        setLoading(false);
        return;
      }

      try {
        console.log('📡 [Tracking] Calling API getOrder...');
        const data = await apiClient.getOrder(orderId);
        console.log('✅ [Tracking] Order data received:', data);
        setOrder(data);
      } catch (error) {
        console.error('❌ [Tracking] Failed to fetch order:', error);
        toast.error('Không thể tải thông tin đơn hàng. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    // Connect to WebSocket for real-time updates
    console.log('🔌 [Tracking] Connecting to WebSocket...');
    const socket = socketService.connect();

    // Listen for order updates
    const handleOrderUpdate = (updatedOrder: Order) => {
      const activeOrderId = localStorage.getItem('activeOrderId');
      console.log('📨 [Tracking] Received order update:', {
        updatedOrderId: updatedOrder.id,
        activeOrderId,
        status: updatedOrder.status,
      });

      if (updatedOrder.id === activeOrderId) {
        console.log('✅ [Tracking] Updating order state');
        setOrder(updatedOrder);

        // Show toast notification based on status
        switch (updatedOrder.status) {
          case 'accepted':
            toast.success('✅ Đơn hàng đã được chấp nhận! Bếp đang chuẩn bị món...');
            break;
          case 'preparing':
            toast.info('👨‍🍳 Đầu bếp đang chế biến món ăn của bạn');
            break;
          case 'ready':
            toast.success('🍽️ Món ăn đã sẵn sàng! Nhân viên sẽ mang đến bàn ngay');
            break;
          case 'served':
            toast.success('✨ Món ăn đã được phục vụ. Chúc quý khách ngon miệng!');
            break;
          case 'cancelled':
            toast.error('❌ Đơn hàng đã bị hủy. Vui lòng liên hệ nhân viên để biết thêm chi tiết.');
            break;
        }
      }
    };

    socket.on('order:accepted', handleOrderUpdate);
    socket.on('order:preparing', handleOrderUpdate);
    socket.on('order:ready', handleOrderUpdate);
    socket.on('order:served', handleOrderUpdate);
    socket.on('order:rejected', handleOrderUpdate);
    socket.on('order:update', handleOrderUpdate);

    // Poll for updates every 30 seconds as backup
    const interval = setInterval(fetchOrder, 30000);

    return () => {
      socket.off('order:accepted', handleOrderUpdate);
      socket.off('order:preparing', handleOrderUpdate);
      socket.off('order:ready', handleOrderUpdate);
      socket.off('order:served', handleOrderUpdate);
      socket.off('order:rejected', handleOrderUpdate);
      socket.off('order:update', handleOrderUpdate);
      clearInterval(interval);
    };
  }, []);

  // Compute effective status based on items
  // If there are pending items, show Validating.
  // If there are accepted items, show Accepted.
  // Prioritize active states over Served state.
  const computedStatus = (() => {
    if (!order) return 'pending';

    // If order has pending items, show Pending state
    if (order.items.some((i) => i.status === 'pending')) return 'pending';

    // If order has accepted items (and not pending), show Accepted state
    if (order.items.some((i) => i.status === 'accepted')) return 'accepted';

    // If order has preparing items, show Preparing state
    if (order.items.some((i) => i.status === 'preparing')) return 'preparing';

    // If order has ready items, show Preparing/Ready state
    if (order.items.some((i) => i.status === 'ready')) return 'ready';

    return order.status;
  })();

  const getStepStatus = (step: string) => {
    if (!order) return 'pending';
    const status = computedStatus; // Use computed status for timeline
    const steps = ['pending', 'accepted', 'preparing', 'ready', 'served', 'completed'];
    const currentIndex = steps.indexOf(status);
    const stepIndex = steps.indexOf(step);

    if (currentIndex > stepIndex) return 'completed';
    if (currentIndex === stepIndex) return 'current';
    return 'pending';
  };

  const renderStep = (
    label: string,
    value: string,
    icon: string,
    time?: string,
    subtext?: string
  ) => {
    const status = getStepStatus(value);
    const isCompleted = status === 'completed';
    const isCurrent = status === 'current';

    return (
      <>
        <div className="flex flex-col items-center">
          <div
            className={`flex size-8 items-center justify-center rounded-full transition-colors ${
              isCompleted || isCurrent
                ? 'bg-primary-orange text-white'
                : 'bg-gray-100 text-gray-400 dark:bg-gray-700'
            }`}
          >
            <span className="material-symbols-outlined text-lg">
              {isCompleted ? 'check' : icon}
            </span>
          </div>
          <div
            className={`h-full min-h-[24px] w-[2px] ${
              isCompleted ? 'bg-primary-orange' : 'bg-gray-200 dark:bg-gray-700'
            }`}
          />
        </div>
        <div className="pb-6 pt-1">
          <p
            className={`text-base font-bold leading-none ${
              isCurrent ? 'text-primary-orange' : 'text-[#181411] dark:text-white'
            }`}
          >
            {label}
          </p>
          <p className="mt-1 text-xs text-[#8c725f] dark:text-gray-500">
            {isCurrent && subtext ? subtext : time}
          </p>
        </div>
      </>
    );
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
        <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/20">
          <span className="material-symbols-outlined text-5xl text-primary-orange">
            receipt_long
          </span>
        </div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Chưa có đơn hàng</h2>
        <p className="max-w-md text-gray-500 dark:text-gray-400">
          Bạn chưa có đơn hàng nào đang hoạt động. Hãy chọn món để bắt đầu đặt hàng.
        </p>
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => navigate(paths.menu)}
            className="rounded-xl bg-primary-orange px-6 py-3 font-bold text-white shadow-lg"
          >
            Xem thực đơn
          </button>
          <button
            onClick={() => {
              // Retry loading order
              window.location.reload();
            }}
            className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-bold text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            Tải lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#f8f5f2] font-display dark:bg-gray-900">
        <MenuHeader />

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 lg:flex-row lg:items-start lg:gap-8 lg:p-8">
          {/* Left Column: Order Details (Items) */}
          <div className="flex-1 overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-gray-800">
            <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-700">
              <h3 className="text-xl font-bold leading-tight text-[#181411] dark:text-white">
                Món đã gọi
              </h3>
            </div>

            <div className="flex max-h-[600px] flex-col overflow-y-auto px-2 py-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <div
                    className="size-20 shrink-0 rounded-xl bg-gray-100 bg-cover bg-center bg-no-repeat shadow-sm"
                    style={{
                      backgroundImage: `url('${item.menuItem?.imageUrl || 'https://placehold.co/100x100'}')`,
                    }}
                  />
                  <div className="flex min-w-0 grow flex-col justify-center">
                    <div className="mb-1 flex items-start justify-between">
                      <p className="truncate pr-2 text-base font-bold leading-tight text-[#181411] dark:text-white">
                        {item.menuItem?.name || 'Món ăn'}
                      </p>
                      <p className="font-bold text-[#181411] dark:text-white">
                        {Number(item.price).toLocaleString()}đ
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          x{item.quantity}
                        </span>
                        {item.notes && (
                          <span className="truncate text-xs italic text-gray-500">"{item.notes}"</span>
                        )}
                      </div>
                      <div
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          item.status === 'served' ||
                          item.status === 'completed' ||
                          order.status === 'completed'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : item.status === 'cancelled'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                        }`}
                      >
                        {item.status === 'served' ||
                        item.status === 'completed' ||
                        order.status === 'completed'
                          ? 'Đã xong'
                          : item.status === 'cancelled'
                            ? 'Đã hủy'
                            : item.status === 'ready'
                              ? 'Sẵn sàng'
                              : item.status === 'preparing'
                                ? 'Đang nấu'
                                : item.status === 'accepted'
                                  ? 'Chờ bếp'
                                  : 'Chờ xác nhận'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 pb-6">
              <div className="flex items-center justify-between border-t border-dashed border-gray-200 py-4 dark:border-gray-700">
                <span className="text-base font-medium text-gray-500 dark:text-gray-400">
                  Tổng số món: {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
                <div className="text-right">
                  <span className="mb-0.5 block text-xs text-gray-500 dark:text-gray-400">
                    Tạm tính
                  </span>
                  <span className="text-xl font-bold text-[#181411] dark:text-white">
                    {Number(order.totalAmount).toLocaleString()}đ
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Status & Timeline (Sticky) */}
          <div className="w-full space-y-6 lg:sticky lg:top-24 lg:w-[400px]">
             {/* Status Card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                Trạng thái đơn hàng
              </h3>
              
               <div className="mb-6 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                  <p className="text-xl font-bold leading-tight text-[#181411] dark:text-white">
                  {computedStatus === 'served' || computedStatus === 'completed'
                    ? 'Chúc ngon miệng!'
                    : 'Đang xử lý...'}
                  </p>
                  <p className="mt-1 text-sm text-[#8c725f] dark:text-gray-400">
                  {computedStatus === 'pending' && '⏳ Đang chờ nhân viên xác nhận đơn hàng...'}
                  {computedStatus === 'accepted' &&
                    '✅ Đơn hàng đã được chấp nhận! Bếp đang chuẩn bị...'}
                  {computedStatus === 'preparing' && '👨‍🍳 Món ăn đang được chế biến.'}
                  {computedStatus === 'ready' &&
                    '🍽️ Món ăn đã sẵn sàng, nhân viên sẽ mang đến ngay!'}
                  {(computedStatus === 'served' || computedStatus === 'completed') &&
                    '✨ Tất cả các món đã được phục vụ.'}
                  {computedStatus === 'cancelled' && '❌ Đơn hàng đã bị hủy.'}
                  </p>
               </div>

              <div className="grid grid-cols-[32px_1fr] gap-x-4 pl-2">
                {renderStep(
                  'Chờ xác nhận',
                  'pending',
                  'schedule',
                  new Date(order.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                  '⏳ Chờ nhân viên xác nhận'
                )}
                {renderStep(
                  'Đã chấp nhận',
                  'accepted',
                  'check_circle',
                  '',
                  '✅ Nhân viên đã xác nhận'
                )}
                {renderStep('Đang chế biến', 'preparing', 'skillet', '', '👨‍🍳 Bếp đang nấu')}
                {renderStep('Sẵn sàng', 'ready', 'room_service', '', '🍽️ Chờ phục vụ')}

                {/* Served Step */}
                <div className="relative flex flex-col items-center">
                  {(computedStatus === 'served' || computedStatus === 'completed') && (
                    <span className="absolute top-0 flex h-8 w-8">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-orange opacity-50" />
                    </span>
                  )}
                  <div
                    className={`relative z-10 flex size-8 items-center justify-center rounded-full ${
                      computedStatus === 'served' || computedStatus === 'completed'
                        ? 'bg-primary-orange text-white shadow-lg shadow-primary-orange/40'
                        : 'bg-gray-100 text-gray-400 dark:bg-gray-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">dinner_dining</span>
                  </div>
                </div>
                <div className="pt-1">
                  <p
                    className={`text-base font-bold leading-none ${
                      computedStatus === 'served' || computedStatus === 'completed'
                        ? 'text-primary-orange'
                        : 'text-gray-400'
                    }`}
                  >
                    Đã phục vụ
                  </p>
                  <p className="mt-1 text-xs text-primary-orange/80">
                    {computedStatus === 'served' || computedStatus === 'completed'
                      ? 'Thưởng thức món ăn!'
                      : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions Card (Sticky Bottom on Mobile, Inline on Desktop) */}
            <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-100 bg-white/95 p-4 backdrop-blur-md lg:static lg:z-auto lg:rounded-2xl lg:border-none lg:bg-white lg:shadow-sm dark:border-gray-800 dark:bg-[#23170f]/95 lg:dark:bg-gray-800">
               {(computedStatus === 'served' || computedStatus === 'completed') ? (
                  <>
                    <button
                      onClick={() => navigate(paths.order.paymentSelection)}
                      className="group flex h-12 w-full items-center justify-center rounded-xl bg-primary-orange text-sm font-bold tracking-wide text-white transition-all active:scale-95 hover:bg-primary-orange/90 hover:shadow-lg hover:shadow-orange-500/20"
                    >
                      <span className="material-symbols-outlined mr-2 text-xl transition-transform group-hover:-translate-y-0.5">receipt_long</span>
                      Yêu cầu thanh toán
                    </button>
                    <button
                      className="mt-3 block w-full text-center text-sm font-medium text-gray-500 transition-colors hover:text-primary-orange dark:text-gray-400"
                      onClick={() => navigate(paths.menu)}
                    >
                      Gọi thêm món
                    </button>
                  </>
               ) : (
                  <>
                     <div className="mb-4 flex items-center justify-center gap-2 lg:hidden">
                        <div className="size-2 animate-pulse rounded-full bg-primary-orange"></div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Đang cập nhật trạng thái...
                        </p>
                     </div>
                     <button
                        className="block w-full text-center text-sm font-bold text-gray-500 transition-colors hover:text-primary-orange dark:text-gray-400"
                        onClick={() => navigate(paths.menu)}
                      >
                        Tiếp tục xem thực đơn
                      </button>
                  </>
               )}
            </div>
            {/* Spacer for Mobile Fixed Bottom */}
            <div className="h-24 lg:hidden"></div>
          </div>
        </main>
      </div>
     </>
   );
 }
