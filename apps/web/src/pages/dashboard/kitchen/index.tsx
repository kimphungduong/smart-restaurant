import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Clock } from 'lucide-react';
import { MdRestaurant } from 'react-icons/md';
import { toast } from 'sonner';
import { Order, OrderStatus } from '@/api/entities';
import { Page } from '@/components/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useKitchenOrders } from '@/hooks';
import { cn } from '@/lib/utils';

// Display statuses type
type DisplayStatus =
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'pending'
  | 'served'
  | 'cancelled'
  | 'completed';

function KitchenOrderCard({
  order,
  displayStatuses,
  onStartPreparing,
  onMarkReady,
  isLoading,
}: {
  order: Order;
  displayStatuses?: DisplayStatus[]; // Filter which items to show
  onStartPreparing?: (id: string) => void;
  onMarkReady?: (id: string) => void;
  isLoading?: boolean;
}) {
  const [timeLeft, setTimeLeft] = useState<{ m: number; s: number } | null>(null);
  const [isOverdue, setIsOverdue] = useState(false);
  const [isTimerLoading, setIsTimerLoading] = useState(true); // Track if timer is loading

  // Filter items based on displayStatuses if provided
  const visibleItems = order.items.filter((item) => {
    if (!displayStatuses) {
      // Default: show active items (not served/cancelled/completed)
      return !['served', 'completed', 'cancelled'].includes(item.status as string);
    }
    return displayStatuses.includes(item.status as DisplayStatus);
  });

  // Calculate prep time only for visible items
  const totalPrepTimeMinutes = visibleItems.reduce(
    (acc, item) => acc + item.quantity * (item.menuItem?.prepTimeMinutes || 15),
    0
  );

  useEffect(() => {
    // Only run timer if we are showing PREPARING items
    const viewingPreparing = !displayStatuses || displayStatuses.includes('preparing');
    if (viewingPreparing && order.status === OrderStatus.PREPARING) {
      // Calculate immediately on mount to avoid flicker
      const calculateTime = () => {
        const startTime = new Date(order.updatedAt).getTime();
        const durationMs = totalPrepTimeMinutes * 60 * 1000;
        const endTime = startTime + durationMs;
        const now = new Date().getTime();
        const diff = endTime - now;

        if (diff <= 0) {
          setIsOverdue(true);
          setTimeLeft({ m: 0, s: 0 });
        } else {
          setIsOverdue(false);
          setTimeLeft({
            m: Math.floor(diff / 60000),
            s: Math.floor((diff % 60000) / 1000),
          });
        }
        setIsTimerLoading(false); // Timer loaded
      };

      // Calculate immediately
      calculateTime();

      // Then update every second
      const interval = setInterval(calculateTime, 1000);

      return () => clearInterval(interval);
    } else {
      // Not viewing preparing, no need for timer loading
      setIsTimerLoading(false);
    }
  }, [order.status, order.updatedAt, totalPrepTimeMinutes, displayStatuses]);

  const timeAgo = formatDistanceToNow(new Date(order.updatedAt || order.createdAt), {
    // Use most recent update
    addSuffix: true,
    locale: vi,
  });

  const tableName = order.table?.tableNumber
    ? `Bàn ${order.table.tableNumber}`
    : order.tableId
      ? `Bàn ${order.tableId.slice(0, 4)}...`
      : 'Đơn Mang Về';

  // Determine styling based on what we are viewing
  const isViewingAccepted = displayStatuses?.includes('accepted');
  const isViewingPreparing = displayStatuses?.includes('preparing');

  const cardBorderColor = isViewingAccepted
    ? 'border-blue-500'
    : isViewingPreparing && isOverdue
      ? 'border-red-500 ring-2 ring-red-100'
      : isViewingPreparing
        ? 'border-orange-500'
        : 'border-gray-200';
  const headerBg = isViewingAccepted
    ? 'bg-blue-50 border-blue-100'
    : isViewingPreparing && isOverdue
      ? 'bg-red-50 border-red-200'
      : isViewingPreparing
        ? 'bg-orange-50 border-orange-100'
        : 'bg-gray-50 border-gray-100';
  const iconColor = isViewingAccepted ? 'text-blue-500' : 'text-orange-500';

  if (visibleItems.length === 0) return null;

  return (
    <div
      className={cn(
        'flex flex-col bg-white rounded-xl border shadow-sm hover:shadow-md transition-all overflow-hidden relative',
        cardBorderColor
      )}
    >
      {/* Header */}
      <div className={cn('flex items-center justify-between p-4 border-b', headerBg)}>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <MdRestaurant className={cn('w-4 h-4', iconColor)} />
            <h3 className="text-base font-bold text-gray-900">{tableName}</h3>
          </div>

          {/* Status Badge - Consistent with Waiter */}
          <Badge
            className={cn(
              'w-fit border',
              order.status === 'accepted' && 'bg-blue-100 text-blue-800 border-blue-200',
              order.status === 'preparing' && 'bg-orange-100 text-orange-800 border-orange-200', // Kitchen uses orange/preparing
              order.status === 'ready' && 'bg-emerald-100 text-emerald-800 border-emerald-200'
            )}
          >
            {order.status === 'accepted' && 'Chờ chế biến'}
            {order.status === 'preparing' && 'Đang chế biến'}
            {order.status === 'ready' && 'Sẵn sàng'}
          </Badge>
        </div>

        {/* Timer / TimeAgo */}
        {isViewingPreparing && isTimerLoading ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md text-sm border self-start bg-gray-100 text-gray-400 border-gray-200">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span className="animate-pulse">--:--</span>
          </div>
        ) : isViewingPreparing && timeLeft ? (
          <div
            className={cn(
              'flex items-center gap-1 px-2 py-0.5 rounded-md font-bold font-mono text-sm border self-start',
              isOverdue
                ? 'bg-red-100 text-red-600 border-red-200 animate-pulse'
                : 'bg-white text-orange-600 border-orange-200'
            )}
          >
            <Clock className="w-3.5 h-3.5" />
            {timeLeft.m}:{timeLeft.s.toString().padStart(2, '0')}
          </div>
        ) : (
          <div className="flex items-center gap-1 text-gray-500 text-sm font-medium self-start">
            <Clock className="w-3.5 h-3.5" />
            <span>{timeAgo}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-3 flex flex-col gap-2 max-h-[400px] overflow-y-auto">
        {visibleItems.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="flex flex-col text-gray-800 bg-gray-50 p-2 rounded-lg border border-gray-100"
          >
            <div className="flex justify-between items-start">
              <span className="font-medium text-sm">
                {item.quantity}x {item.menuItem?.name}
              </span>
              {item.menuItem?.prepTimeMinutes && (
                <span className="text-xs text-gray-400 mt-0.5">
                  {item.menuItem.prepTimeMinutes}p
                </span>
              )}
            </div>

            {/* Modifiers */}
            {item.modifiers && item.modifiers.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {item.modifiers.map((mod: any, i: number) => (
                  <span
                    key={i}
                    className="text-xs bg-white px-1.5 py-0 rounded text-gray-600 border border-gray-200"
                  >
                    {mod.name || mod.optionName}
                  </span>
                ))}
              </div>
            )}

            {/* Notes */}
            {item.notes && (
              <div className="mt-1 text-sm text-amber-700 italic border-l-2 border-amber-300 pl-2">
                {item.notes}
              </div>
            )}
          </div>
        ))}

        {order.notes && (
          <div className="mt-1 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 mb-1 text-yellow-700">
              <span className="text-xs font-bold uppercase">Ghi chú đơn:</span>
            </div>
            <p className="text-sm text-gray-800">{order.notes}</p>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="p-4 pt-3 border-t bg-gray-50/50">
        {isViewingAccepted && onStartPreparing && (
          <Button
            onClick={() => onStartPreparing(order.id)}
            disabled={isLoading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 font-bold shadow-sm text-base"
          >
            Bắt đầu chế biến
          </Button>
        )}
        {isViewingPreparing && onMarkReady && (
          <Button
            onClick={() => onMarkReady(order.id)}
            disabled={isLoading}
            className={cn(
              'w-full h-11 font-bold shadow-sm text-base',
              isOverdue
                ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                : 'bg-green-600 hover:bg-green-700'
            )}
          >
            Hoàn thành
          </Button>
        )}
      </div>
    </div>
  );
}

export default function KitchenDashboard() {
  const { queueOrders, preparingOrders, isQueueLoading, startPreparing, markAsReady } =
    useKitchenOrders();

  const [activeTab, setActiveTab] = useState<'queue' | 'preparing' | 'all'>('queue');

  const handleStartPreparing = async (orderId: string) => {
    try {
      await startPreparing.mutateAsync(orderId);
      toast.success('Đã bắt đầu chế biến!');
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleMarkAsReady = async (orderId: string) => {
    try {
      await markAsReady.mutateAsync(orderId);
      toast.success('Đã hoàn thành!');
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  // Logic to split orders
  const allActiveOrders = [...queueOrders, ...preparingOrders];
  // Deduplicate if needed? Backend queries shouldn't overlap on Status, but let's be safe if we rely on IDs.
  // Actually, queueOrders checks status=ACCEPTED. preparingOrders checks status=PREPARING.
  // So no ID overlap. A single Order ID corresponds to ONE Status.
  // BUT: We want to show the Order in the QUEUE tab if it has ACCEPTED items, even if Status is PREPARING.

  // So "Queue Display" = Orders that have any 'accepted' items.
  const queueDisplay = allActiveOrders
    .filter((o) => o.items.some((i) => i.status === 'accepted'))
    .sort(
      (a, b) =>
        new Date(a.updatedAt || a.createdAt).getTime() -
        new Date(b.updatedAt || b.createdAt).getTime()
    ); // Oldest update first

  // "Preparing Display" = Orders that have any 'preparing' items.
  const preparingDisplay = allActiveOrders
    .filter((o) => o.items.some((i) => i.status === 'preparing'))
    .sort(
      (a, b) =>
        new Date(a.updatedAt || a.createdAt).getTime() -
        new Date(b.updatedAt || b.createdAt).getTime()
    );

  // "All Display" = Show everything normally
  const allDisplay = allActiveOrders.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const displayedOrders =
    activeTab === 'queue'
      ? queueDisplay
      : activeTab === 'preparing'
        ? preparingDisplay
        : allDisplay;
  const isLoading = isQueueLoading;

  return (
    <Page title="Kitchen">
      {/* Tab Navigation (Waiter Style) */}
      <div className="border-b mb-6">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('queue')}
            className={cn(
              'relative px-5 py-3 text-sm font-bold transition-colors',
              activeTab === 'queue'
                ? 'text-blue-600 bg-blue-50 rounded-t-lg'
                : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
            )}
          >
            Chờ chế biến
            {queueDisplay.length > 0 && (
              <Badge className="ml-2 bg-blue-600 text-white hover:bg-blue-600 h-5 px-1.5 text-xs">
                {queueDisplay.length}
              </Badge>
            )}
            {activeTab === 'queue' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('preparing')}
            className={cn(
              'relative px-5 py-3 text-sm font-bold transition-colors',
              activeTab === 'preparing'
                ? 'text-orange-600 bg-orange-50 rounded-t-lg'
                : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
            )}
          >
            Đang chế biến
            {preparingDisplay.length > 0 && (
              <Badge className="ml-2 bg-orange-600 text-white hover:bg-orange-600 h-5 px-1.5 text-xs">
                {preparingDisplay.length}
              </Badge>
            )}
            {activeTab === 'preparing' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={cn(
              'relative px-5 py-3 text-sm font-bold transition-colors',
              activeTab === 'all'
                ? 'text-gray-900 bg-gray-100 rounded-t-lg'
                : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
            )}
          >
            Tất cả ({allDisplay.length})
            {activeTab === 'all' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-xl border border-dashed border-gray-200">
            <span className="material-symbols-outlined text-gray-300 text-6xl mb-4">
              {activeTab === 'preparing' ? 'skillet' : 'inbox'}
            </span>
            <p className="text-xl font-semibold text-gray-800">
              {activeTab === 'queue' && 'Không có đơn chờ'}
              {activeTab === 'preparing' && 'Không có đơn đang làm'}
              {activeTab === 'all' && 'Không có đơn hàng nào'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayedOrders.map((order) => (
              <KitchenOrderCard
                key={order.id}
                order={order}
                displayStatuses={
                  activeTab === 'queue'
                    ? ['accepted']
                    : activeTab === 'preparing'
                      ? ['preparing']
                      : undefined
                }
                onStartPreparing={handleStartPreparing}
                onMarkReady={handleMarkAsReady}
                isLoading={startPreparing.isPending || markAsReady.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </Page>
  );
}
