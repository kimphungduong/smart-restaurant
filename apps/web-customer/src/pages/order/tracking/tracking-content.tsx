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
      <div className="min-h-screen bg-gray-50 font-display dark:bg-gray-900">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col bg-white dark:bg-gray-800">
          <MenuHeader />

          <div className="flex-1 overflow-y-auto pb-36">
            <div className="px-5 pb-2 pt-6">
              <div className="flex flex-col gap-2">
                <p className="text-[28px] font-bold leading-tight tracking-tight text-[#181411] dark:text-white">
                  {computedStatus === 'served' || computedStatus === 'completed'
                    ? 'Chúc ngon miệng!'
                    : 'Đang xử lý...'}
                </p>
                <p className="text-sm font-normal leading-normal text-[#8c725f] dark:text-gray-400">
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
            </div>

            <div className="px-5 py-6">
              <div className="grid grid-cols-[32px_1fr] gap-x-4">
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

            <div className="h-2 w-full bg-[#f5f2f0] dark:bg-white/5" />

            <div className="px-5 pb-2 pt-6">
              <h3 className="text-xl font-bold leading-tight text-[#181411] dark:text-white">
                Món đã gọi
              </h3>
            </div>

            <div className="flex flex-col px-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <div
                    className="size-16 shrink-0 rounded-lg bg-gray-100 bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url('${item.menuItem?.imageUrl || 'https://placehold.co/100x100'}')`,
                    }}
                  />
                  <div className="flex min-w-0 grow flex-col justify-center">
                    <div className="mb-1 flex items-start justify-between">
                      <p className="truncate pr-2 text-base font-semibold leading-normal text-[#181411] dark:text-white">
                        {item.menuItem?.name || 'Món ăn'}
                      </p>
                      <p className="text-sm font-bold text-[#181411] dark:text-white">
                        {Number(item.price).toLocaleString()}đ
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-normal text-[#8c725f] dark:text-gray-400">
                        SL: {item.quantity}
                      </p>
                      <div className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-white/10 dark:text-gray-400">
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
                    {item.notes && (
                      <p className="mt-1 text-[10px] italic text-gray-500">"{item.notes}"</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 px-5">
              <div className="flex items-center justify-between border-t border-dashed border-[#e6dfdb] py-4 dark:border-white/10">
                <span className="text-base font-medium text-[#8c725f] dark:text-gray-400">
                  Tổng số món: {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
                <div className="text-right">
                  <span className="mb-0.5 block text-xs text-[#8c725f] dark:text-gray-400">
                    Tạm tính
                  </span>
                  <span className="text-xl font-bold text-[#181411] dark:text-white">
                    {Number(order.totalAmount).toLocaleString()}đ
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Buttons - Only show when order is served/completed */}
          {(computedStatus === 'served' || computedStatus === 'completed') && (
            <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#f5f2f0] bg-white/90 p-4 backdrop-blur-lg dark:border-white/5 dark:bg-[#23170f]/95">
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(paths.order.paymentSelection)}
                  className="flex h-12 flex-1 items-center justify-center rounded-xl bg-primary-orange text-sm font-bold tracking-wide text-white transition active:scale-95 hover:bg-primary-orange/90"
                >
                  <span className="material-symbols-outlined mr-2 text-lg">receipt_long</span>
                  Yêu cầu thanh toán
                </button>
              </div>
              <button
                className="mt-3 block w-full text-center text-sm font-medium text-[#8c725f] transition-colors hover:text-primary-orange dark:text-gray-400 dark:hover:text-primary-orange"
                onClick={() => navigate(paths.menu)}
              >
                Gọi thêm món
              </button>
            </div>
          )}

          {/* Loading/Waiting State - Show when order is not yet served */}
          {computedStatus !== 'served' && computedStatus !== 'completed' && (
            <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#f5f2f0] bg-white/90 p-4 backdrop-blur-lg dark:border-white/5 dark:bg-[#23170f]/95">
              <div className="flex items-center justify-center gap-2 py-2">
                <div className="size-2 animate-pulse rounded-full bg-primary-orange"></div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {computedStatus === 'pending' && 'Đang chờ nhân viên xác nhận...'}
                  {computedStatus === 'accepted' && 'Đơn hàng đã được chấp nhận, đang chuẩn bị...'}
                  {computedStatus === 'preparing' && 'Đang chế biến món ăn...'}
                  {computedStatus === 'ready' && 'Món đã sẵn sàng, chờ phục vụ...'}
                </p>
              </div>
              <button
                className="mt-2 block w-full text-center text-sm font-medium text-[#8c725f] transition-colors hover:text-primary-orange dark:text-gray-400 dark:hover:text-primary-orange"
                onClick={() => navigate(paths.menu)}
              >
                Tiếp tục xem thực đơn
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
