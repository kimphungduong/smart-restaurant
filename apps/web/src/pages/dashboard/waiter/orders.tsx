import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Check, Clock, Smartphone } from 'lucide-react';
import { MdRestaurant } from 'react-icons/md';
// import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Order, OrderStatus } from '@/api/entities';
import { Page } from '@/components/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useWaiterOrders } from '@/hooks';
import { cn } from '@/lib/utils';

function OrderCard({
  order,
  onAccept,
  onReject,
  onServe,
  onAcceptItems,
  isLoading,
}: {
  order: Order;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onServe?: (id: string) => void;
  onAcceptItems?: (id: string) => void;
  isLoading?: boolean;
}) {
  // Backend returns UTC time, use updatedAt to show most recent activity
  const orderDate = new Date(order.updatedAt || order.createdAt);
  const timeAgo = formatDistanceToNow(orderDate, {
    addSuffix: true,
    locale: vi,
  });

  // Calculate minutes since order was placed
  const minutesSinceOrder = Math.floor((Date.now() - orderDate.getTime()) / 60000);
  const isUrgent = minutesSinceOrder >= 10;
  const isNew = minutesSinceOrder < 2;

  const isPending = order.status === OrderStatus.PENDING;
  const isReady = order.status === OrderStatus.READY;
  const hasPendingItems = order.items.some((item) => item.status === 'pending');
  const isExistingOrderWithNewItems = !isPending && hasPendingItems;

  return (
    <div
      className={cn(
        'flex flex-col bg-white rounded-xl border shadow-sm hover:shadow-md transition-all overflow-hidden relative',
        isUrgent && isPending && 'border-red-300',
        !isUrgent && 'border-gray-200'
      )}
    >
      {/* New Order Indicator */}
      {isNew && isPending && (
        <div className="absolute top-3 right-3">
          <span className="flex size-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full size-3 bg-orange-500"></span>
          </span>
        </div>
      )}

      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between p-4 border-b',
          isUrgent && isPending && 'bg-red-50 border-red-200',
          !isUrgent && isPending && 'bg-amber-50 border-amber-200',
          isReady && 'bg-emerald-50 border-emerald-200',
          !isPending && !isReady && 'bg-gray-50 border-gray-200'
        )}
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            {order.tableId ? (
              <>
                <MdRestaurant className="w-4 h-4 text-orange-500" />
                <h3 className="text-base font-bold text-gray-900">
                  Bàn {order.table?.tableNumber || order.tableId}
                </h3>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-blue-500" />
                <h3 className="text-base font-bold text-gray-900">Online</h3>
              </>
            )}
          </div>

          {/* Status Badge */}
          <Badge
            className={cn(
              'w-fit border',
              order.status === OrderStatus.PENDING &&
                'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100',
              order.status === OrderStatus.ACCEPTED &&
                'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100',
              order.status === OrderStatus.PREPARING &&
                'bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-100',
              order.status === OrderStatus.READY &&
                'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
              order.status === OrderStatus.SERVED &&
                'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-100',
              order.status === OrderStatus.COMPLETED &&
                'bg-green-100 text-green-800 border-green-200 hover:bg-green-100',
              order.status === OrderStatus.CANCELLED &&
                'bg-red-100 text-red-800 border-red-200 hover:bg-red-100'
            )}
          >
            {order.status === OrderStatus.PENDING && 'Chờ xác nhận'}
            {order.status === OrderStatus.ACCEPTED && 'Đã nhận'}
            {order.status === OrderStatus.PREPARING && 'Đang làm'}
            {order.status === OrderStatus.READY && 'Sẵn sàng'}
            {order.status === OrderStatus.SERVED && 'Đã phục vụ'}
            {order.status === OrderStatus.COMPLETED && 'Hoàn thành'}
            {order.status === OrderStatus.CANCELLED && 'Đã hủy'}
          </Badge>
        </div>

        {/* Time Badge */}
        {isUrgent && isPending ? (
          <div className="flex items-center gap-1 text-red-600 bg-red-100 px-2 py-0.5 rounded-md self-start">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-sm font-bold">{minutesSinceOrder} phút</span>
          </div>
        ) : isNew && isPending ? (
          <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-0.5 rounded-md font-bold self-start">
            <span className="text-sm">⚡ Vừa xong</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-gray-500 self-start">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-sm font-medium">{timeAgo}</span>
          </div>
        )}
      </div>

      {/* Items List - Max height 300px with scroll */}
      <div className="flex-1 p-3 flex flex-col gap-2 max-h-[300px] overflow-y-auto">
        {/* Pending items (new items need confirmation) */}
        {order.items.filter((item) => item.status === 'pending').length > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                Món mới - Chờ xác nhận
              </span>
            </div>
            <div className="space-y-1.5">
              {order.items
                .filter((item) => item.status === 'pending')
                .map((item, idx) => (
                  <div
                    key={`pending-${item.id}-${idx}`}
                    className="flex flex-col text-gray-800 bg-amber-50 p-2 rounded-lg border border-amber-200"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-medium text-sm">
                        {item.quantity}x {item.menuItem?.name || 'Món ăn'}
                      </span>
                      <span className="text-sm font-bold text-gray-600">
                        {((Number(item.price) * item.quantity) / 1000).toFixed(0)}k
                      </span>
                    </div>
                    {/* Modifiers */}
                    {item.modifiers && item.modifiers.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {item.modifiers.map((mod: any, i: number) => (
                          <span
                            key={i}
                            className="text-xs bg-white px-1.5 py-0.5 rounded text-amber-800 border border-amber-100"
                          >
                            {mod.optionName}
                          </span>
                        ))}
                      </div>
                    )}
                    {/* Notes */}
                    {item.notes && (
                      <div className="mt-1 text-xs text-amber-700 italic border-l-2 border-amber-300 pl-2">
                        {item.notes}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Accepted/Other items */}
        {order.items.filter((item) => item.status !== 'pending').length > 0 && (
          <div>
            {order.items.filter((item) => item.status === 'pending').length > 0 && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  Đã xác nhận
                </span>
              </div>
            )}
            <div className="space-y-1.5">
              {order.items
                .filter((item) => item.status !== 'pending')
                .map((item, idx) => (
                  <div
                    key={`accepted-${item.id}-${idx}`}
                    className="flex flex-col text-gray-700 p-1 border-b border-dashed last:border-0 border-gray-100"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-medium text-sm">
                        {item.quantity}x {item.menuItem?.name || 'Món ăn'}
                      </span>
                      <span className="text-sm font-bold text-gray-500">
                        {((Number(item.price) * item.quantity) / 1000).toFixed(0)}k
                      </span>
                    </div>
                    {/* Modifiers */}
                    {item.modifiers && item.modifiers.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {item.modifiers.map((mod: any, i: number) => (
                          <span
                            key={i}
                            className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600"
                          >
                            {mod.optionName}
                          </span>
                        ))}
                      </div>
                    )}
                    {/* Notes */}
                    {item.notes && (
                      <div className="mt-1 text-xs text-gray-500 italic pl-2 border-l-2 border-gray-200">
                        {item.notes}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Order Notes - Yellow Background Style */}
        {order.notes && (
          <div className="mt-1 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 mb-1 text-yellow-700">
              <span className="text-sm">📝</span>
              <span className="text-xs font-bold uppercase">Ghi chú</span>
            </div>
            <p className="text-sm text-gray-800">{order.notes}</p>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="px-4 py-3 border-t bg-gray-50">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">Tổng cộng</span>
          <span className="text-base font-bold text-orange-600">
            {Number(order.totalAmount).toLocaleString()}đ
          </span>
        </div>
      </div>

      {/* Actions */}
      {isPending && onAccept && onReject && (
        <div className="p-4 pt-0 grid grid-cols-2 gap-3 bg-gray-50">
          <Button
            onClick={() => onReject(order.id)}
            disabled={isLoading}
            variant="outline"
            className="h-11 bg-gray-100 border-gray-200 text-gray-700 font-bold hover:bg-gray-200"
          >
            Từ chối
          </Button>
          <Button
            onClick={() => onAccept(order.id)}
            disabled={isLoading}
            className="h-11 bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-sm"
          >
            Chấp nhận
          </Button>
        </div>
      )}

      {isReady && onServe && (
        <div className="p-4 pt-0 bg-gray-50">
          <Button
            onClick={() => onServe(order.id)}
            disabled={isLoading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 font-bold"
          >
            <Check className="w-4 h-4 mr-1.5" />
            Đánh dấu đã phục vụ
          </Button>
        </div>
      )}

      {/* Accept New Items Button - for existing orders with new pending items */}
      {isExistingOrderWithNewItems && onAcceptItems && (
        <div className="p-4 pt-0 grid grid-cols-2 gap-3 bg-gray-50">
          <Button
            onClick={() => onReject?.(order.id)}
            disabled={isLoading}
            variant="outline"
            className="h-11 bg-gray-100 border-gray-200 text-gray-700 font-bold hover:bg-gray-200"
          >
            Từ chối
          </Button>
          <Button
            onClick={() => onAcceptItems(order.id)}
            disabled={isLoading}
            className="h-11 bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-sm"
          >
            Chấp nhận
          </Button>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  // const navigate = useNavigate(); // Removed unused
  const {
    orders = [],
    isPending: isPendingLoading,
    acceptOrder,
    acceptOrderItems,
    rejectOrder,
    markAsServed,
  } = useWaiterOrders();
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [orderFilter, setOrderFilter] = useState<'pending' | 'ready' | 'all'>('pending');

  const pendingOrders = orders.filter((o) => o.status === OrderStatus.PENDING);
  const readyOrders = orders.filter((o) => o.status === OrderStatus.READY);
  const activeOrders = orders.filter(
    (o) => !([OrderStatus.COMPLETED, OrderStatus.CANCELLED] as string[]).includes(o.status)
  );

  // Orders with new pending items (not in pending status but have pending items)
  const ordersWithNewItems = orders.filter(
    (o) => o.status !== OrderStatus.PENDING && o.items?.some((item) => item.status === 'pending')
  );

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await acceptOrder.mutateAsync(orderId);
      toast.success('✅ Đã chấp nhận đơn hàng');
    } catch (error) {
      toast.error('❌ Không thể chấp nhận');
      console.error(error);
    }
  };

  const handleAcceptItems = async (orderId: string) => {
    try {
      await acceptOrderItems.mutateAsync({ orderId });
      toast.success('✅ Đã xác nhận món mới');
    } catch (error) {
      toast.error('❌ Không thể xác nhận món');
      console.error(error);
    }
  };

  const handleRejectOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setRejectDialogOpen(true);
  };

  const confirmRejectOrder = async () => {
    try {
      await rejectOrder.mutateAsync({
        orderId: selectedOrderId,
        reason: rejectionReason,
      });
      toast.success('Đã từ chối đơn hàng');
      setRejectDialogOpen(false);
      setRejectionReason('');
    } catch (error) {
      toast.error('Không thể từ chối');
      console.error(error);
    }
  };

  const handleMarkAsServed = async (orderId: string) => {
    try {
      await markAsServed.mutateAsync(orderId);
      toast.success('✨ Đã phục vụ xong');
    } catch (error) {
      toast.error('Không thể cập nhật');
      console.error(error);
    }
  };

  // For pending tab: show pending orders + orders with new pending items
  const ordersNeedingAttention = [
    ...pendingOrders,
    ...ordersWithNewItems.filter((o) => !pendingOrders.find((p) => p.id === o.id)),
  ];

  const displayedOrders =
    orderFilter === 'pending'
      ? ordersNeedingAttention
      : orderFilter === 'ready'
        ? readyOrders
        : activeOrders;

  return (
    <Page title="Quản lý đơn hàng">
      {/* Tab Navigation */}
      <div className="border-b mb-6">
        <div className="flex gap-1">
          <button
            onClick={() => setOrderFilter('pending')}
            className={cn(
              'relative px-4 py-3 text-sm font-semibold transition-colors',
              orderFilter === 'pending'
                ? 'text-amber-600 bg-amber-50 rounded-t-lg'
                : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
            )}
          >
            Chờ xác nhận
            {(pendingOrders.length > 0 || ordersWithNewItems.length > 0) && (
              <Badge className="ml-2 bg-amber-600 text-white hover:bg-amber-600 h-5 px-1.5 text-xs">
                {pendingOrders.length + ordersWithNewItems.length}
              </Badge>
            )}
            {orderFilter === 'pending' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"></div>
            )}
          </button>
          <button
            onClick={() => setOrderFilter('ready')}
            className={cn(
              'relative px-4 py-3 text-sm font-semibold transition-colors',
              orderFilter === 'ready'
                ? 'text-emerald-600 bg-emerald-50 rounded-t-lg'
                : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
            )}
          >
            Sẵn sàng
            {readyOrders.length > 0 && (
              <Badge className="ml-2 bg-emerald-600 text-white hover:bg-emerald-600 h-5 px-1.5 text-xs">
                {readyOrders.length}
              </Badge>
            )}
            {orderFilter === 'ready' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600"></div>
            )}
          </button>
          <button
            onClick={() => setOrderFilter('all')}
            className={cn(
              'relative px-4 py-3 text-sm font-semibold transition-colors',
              orderFilter === 'all'
                ? 'text-blue-600 bg-blue-50 rounded-t-lg'
                : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
            )}
          >
            Tất cả ({activeOrders.length})
            {orderFilter === 'all' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {isPendingLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
            <MdRestaurant className="w-16 h-16 text-gray-400 mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">
              {orderFilter === 'pending' && 'Không có đơn chờ xác nhận'}
              {orderFilter === 'ready' && 'Chưa có món sẵn sàng'}
              {orderFilter === 'all' && 'Không có đơn hàng'}
            </p>
            <p className="text-sm text-gray-500">
              {orderFilter === 'pending' && 'Đơn mới sẽ hiển thị tại đây'}
              {orderFilter === 'ready' && 'Món từ bếp sẽ hiển thị tại đây'}
              {orderFilter === 'all' && 'Tất cả đơn đang hoạt động'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayedOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onAccept={orderFilter === 'pending' ? handleAcceptOrder : undefined}
                onReject={orderFilter === 'pending' ? handleRejectOrder : undefined}
                onServe={orderFilter === 'ready' ? handleMarkAsServed : undefined}
                onAcceptItems={handleAcceptItems}
                isLoading={
                  acceptOrder.isPending ||
                  rejectOrder.isPending ||
                  markAsServed.isPending ||
                  acceptOrderItems.isPending
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Từ chối đơn hàng</DialogTitle>
            <DialogDescription>
              Vui lòng nhập lý do từ chối để thông báo cho khách hàng
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Ví dụ: Hết nguyên liệu, món không còn phục vụ..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
            className="resize-none"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setRejectionReason('');
              }}
            >
              Hủy
            </Button>
            <Button
              onClick={confirmRejectOrder}
              disabled={rejectOrder.isPending || !rejectionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              Xác nhận từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
