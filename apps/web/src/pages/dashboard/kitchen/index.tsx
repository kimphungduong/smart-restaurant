import { useEffect, useState } from 'react';
import { differenceInMinutes, formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'sonner';
import { Order, OrderItem, OrderStatus } from '@/api/entities';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useKitchenOrders } from '@/hooks';
import { cn } from '@/lib/utils';

function KitchenOrderCard({
  order,
  onStartPreparing,
  onMarkReady,
  isLoading,
}: {
  order: Order;
  onStartPreparing?: (id: string) => void;
  onMarkReady?: (id: string) => void;
  isLoading?: boolean;
}) {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (order.status === OrderStatus.PREPARING) {
      const interval = setInterval(() => {
        const minutes = differenceInMinutes(new Date(), new Date(order.updatedAt));
        setElapsedTime(minutes);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [order.status, order.updatedAt]);

  const timeAgo = formatDistanceToNow(new Date(order.createdAt), {
    addSuffix: true,
    locale: vi,
  });

  const isUrgent = order.status === OrderStatus.PREPARING && elapsedTime > 15;
  const isWarning = order.status === OrderStatus.PREPARING && elapsedTime > 10;

  return (
    <Card
      className={cn(
        'hover:shadow-lg transition-all border-2',
        isUrgent && 'border-red-500 animate-pulse',
        isWarning && !isUrgent && 'border-orange-500',
        order.status === OrderStatus.ACCEPTED && 'border-blue-500',
        order.status === OrderStatus.READY && 'border-green-500'
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-2xl font-black">BÀN {order.tableId}</CardTitle>
            <p className="text-sm text-muted-foreground">{timeAgo}</p>
          </div>
          {order.status === OrderStatus.PREPARING && (
            <div
              className={cn(
                'text-center px-4 py-2 rounded-lg font-bold text-lg',
                isUrgent && 'bg-red-100 text-red-700',
                isWarning && !isUrgent && 'bg-orange-100 text-orange-700',
                !isWarning && 'bg-blue-100 text-blue-700'
              )}
            >
              {elapsedTime} phút
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Order Items */}
        <div className="space-y-3">
          {order.items.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center font-black text-xl">
                    {item.quantity}
                  </div>
                  <p className="font-bold text-lg">{item.menuItem?.name || 'Unknown Item'}</p>
                </div>
              </div>
              {item.modifiers && item.modifiers.length > 0 && (
                <div className="ml-13 space-y-1">
                  {item.modifiers.map((mod, idx) => (
                    <p key={idx} className="text-sm text-muted-foreground">
                      • {mod.name}
                    </p>
                  ))}
                </div>
              )}
              {item.notes && (
                <div className="ml-13 mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-sm font-medium text-yellow-800">📝 {item.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* General Notes */}
        {order.notes && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm font-bold text-yellow-800 mb-1">Ghi chú chung:</p>
            <p className="text-sm text-yellow-700">{order.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {order.status === OrderStatus.ACCEPTED && onStartPreparing && (
            <Button
              onClick={() => onStartPreparing(order.id)}
              disabled={isLoading}
              className="w-full h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700"
            >
              <span className="material-symbols-outlined text-2xl mr-2">play_arrow</span>
              BẮT ĐẦU CHẾ BIẾN
            </Button>
          )}
          {order.status === OrderStatus.PREPARING && onMarkReady && (
            <Button
              onClick={() => onMarkReady(order.id)}
              disabled={isLoading}
              className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700"
            >
              <span className="material-symbols-outlined text-2xl mr-2">check_circle</span>
              HOÀN THÀNH
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function KitchenDashboard() {
  const {
    queueOrders,
    preparingOrders,
    activeOrders,
    isQueueLoading,
    startPreparing,
    markAsReady,
  } = useKitchenOrders();

  const handleStartPreparing = async (orderId: string) => {
    try {
      await startPreparing.mutateAsync(orderId);
      toast.success('Đã bắt đầu chế biến!');
    } catch (error) {
      toast.error('Không thể bắt đầu chế biến');
      console.error(error);
    }
  };

  const handleMarkAsReady = async (orderId: string) => {
    try {
      await markAsReady.mutateAsync(orderId);
      toast.success('Món ăn đã sẵn sàng!');
    } catch (error) {
      toast.error('Không thể đánh dấu hoàn thành');
      console.error(error);
    }
  };

  return (
    <div className="p-4 md:p-8 scroll-smooth min-h-screen bg-gray-900">
      <div className="mx-auto max-w-[1600px] flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex items-center justify-between text-white">
          <div>
            <h1 className="text-4xl font-black tracking-tight">🍳 BẾP - KITCHEN DISPLAY</h1>
            <p className="text-gray-400 mt-2 text-lg">
              Hệ thống hiển thị đơn hàng cho nhân viên bếp
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="size-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-lg text-gray-300">Đang kết nối</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-blue-600 border-0 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Đang chờ</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-black">{queueOrders.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-orange-600 border-0 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Đang chế biến</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-black">{preparingOrders.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-green-600 border-0 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">
                Tổng đơn đang hoạt động
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-black">{activeOrders.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Preparing Orders - Priority */}
        {preparingOrders.length > 0 && (
          <div>
            <h2 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-3xl">restaurant</span>
              ĐANG CHẾ BIẾN ({preparingOrders.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {preparingOrders.map((order) => (
                <KitchenOrderCard
                  key={order.id}
                  order={order}
                  onMarkReady={handleMarkAsReady}
                  isLoading={markAsReady.isPending}
                />
              ))}
            </div>
          </div>
        )}

        {/* Queue Orders */}
        <div>
          <h2 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl">schedule</span>
            HÀNG CHỜ ({queueOrders.length})
          </h2>
          {isQueueLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white"></div>
            </div>
          ) : queueOrders.length === 0 ? (
            <Alert className="bg-gray-800 border-gray-700">
              <AlertDescription className="text-center py-8 text-gray-300">
                <span className="material-symbols-outlined text-6xl text-gray-600 mb-4 block">
                  inbox
                </span>
                <p className="text-xl">Không có đơn hàng trong hàng chờ</p>
              </AlertDescription>
            </Alert>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {queueOrders.map((order) => (
                <KitchenOrderCard
                  key={order.id}
                  order={order}
                  onStartPreparing={handleStartPreparing}
                  isLoading={startPreparing.isPending}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
