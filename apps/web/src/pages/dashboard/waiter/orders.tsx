import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ArrowLeft, Check, Clock, MapPin, Smartphone, X } from 'lucide-react';
import { MdRestaurant } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Order, OrderItem, OrderStatus } from '@/api/entities';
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
import { paths } from '@/routes/paths';

// Order Item Card Component
function OrderItemCard({ item, isNew }: { item: OrderItem; isNew: boolean }) {
  return (
    <div
      className={cn(
        'flex gap-3 p-3 rounded-lg transition-colors mb-2',
        isNew ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50 hover:bg-gray-100'
      )}
    >
      {/* Food Image */}
      <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-gray-200">
        {item.menuItem?.imageUrl ? (
          <>
            <img
              src={item.menuItem.imageUrl}
              alt={item.menuItem.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute -top-1 -right-1 bg-gray-900 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">
              {item.quantity}
            </div>
          </>
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <MdRestaurant className="w-6 h-6 text-gray-400" />
          </div>
        )}
      </div>

      {/* Item Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-sm">
              {item.menuItem?.name || 'Món ăn'}
            </p>
            {item.menuItem?.description && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {item.menuItem.description}
              </p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="font-semibold text-gray-900">
              {(Number(item.price) * item.quantity).toLocaleString()}₫
            </p>
            {item.quantity > 1 && (
              <p className="text-xs text-gray-500">
                {Number(item.price).toLocaleString()}₫ × {item.quantity}
              </p>
            )}
          </div>
        </div>

        {/* Modifiers */}
        {item.modifiers && item.modifiers.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {item.modifiers.map((mod: any, i: number) => (
              <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">
                {mod.optionName}
              </span>
            ))}
          </div>
        )}

        {/* Notes */}
        {item.notes && (
          <div className="mt-1.5 px-2 py-1 bg-amber-50 rounded text-xs text-amber-800">
            Ghi chú: {item.notes}
          </div>
        )}
      </div>
    </div>
  );
}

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
  // Backend returns UTC time, but we need to handle it properly
  const orderDate = new Date(order.createdAt);
  const timeAgo = formatDistanceToNow(orderDate, {
    addSuffix: true,
    locale: vi,
  });

  const isPending = order.status === OrderStatus.PENDING;
  const isReady = order.status === OrderStatus.READY;
  const hasPendingItems = order.items.some(item => item.status === 'pending');
  const isExistingOrderWithNewItems = !isPending && hasPendingItems;

  return (
    <div className={cn(
      "bg-white rounded-xl border hover:shadow-lg transition-all overflow-hidden",
      isExistingOrderWithNewItems ? "border-amber-400 ring-2 ring-amber-200" : "border-gray-200"
    )}>
      {/* New Items Banner */}
      {isExistingOrderWithNewItems && (
        <div className="bg-amber-500 text-white px-4 py-2 flex items-center gap-2 animate-pulse">
          <span className="text-lg">🔔</span>
          <span className="font-semibold text-sm">Có món mới được thêm!</span>
        </div>
      )}
      
      {/* Header */}
      <div
        className={cn(
          'px-4 py-3 border-b',
          isPending && 'bg-amber-50 border-amber-200',
          isReady && 'bg-emerald-50 border-emerald-200',
          !isPending && !isReady && 'bg-gray-50 border-gray-200'
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {order.tableId ? (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-600" />
                <span className="font-semibold text-gray-900">
                  Bàn {order.table?.tableNumber || order.tableId}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-gray-900">Online</span>
              </div>
            )}
            <span className="text-sm text-gray-500">•</span>
            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <Clock className="w-3.5 h-3.5" />
              <span>{timeAgo}</span>
            </div>
          </div>
          {isPending && (
            <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-300">
              Chờ xác nhận
            </Badge>
          )}
          {isReady && (
            <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-300">
              Sẵn sàng
            </Badge>
          )}
        </div>
      </div>

      {/* Items - Group by status */}
      <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
        {/* Pending items (new items need confirmation) */}
        {order.items.filter(item => item.status === 'pending').length > 0 && (
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                ⏳ Món mới - Chờ xác nhận
              </span>
            </div>
            {order.items.filter(item => item.status === 'pending').map((item, idx) => (
              <OrderItemCard key={`pending-${item.id}-${idx}`} item={item} isNew={true} />
            ))}
          </div>
        )}
        
        {/* Accepted/Other items */}
        {order.items.filter(item => item.status !== 'pending').length > 0 && (
          <div>
            {order.items.filter(item => item.status === 'pending').length > 0 && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  ✓ Đã xác nhận
                </span>
              </div>
            )}
            {order.items.filter(item => item.status !== 'pending').map((item, idx) => (
              <OrderItemCard key={`accepted-${item.id}-${idx}`} item={item} isNew={false} />
            ))}
          </div>
        )}
      </div>

      {/* Order Notes */}
      {order.notes && (
        <div className="px-4 pb-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5">
            <p className="text-xs text-blue-900">
              <span className="font-semibold">Ghi chú:</span> {order.notes}
            </p>
          </div>
        </div>
      )}

      {/* Total */}
      <div className="px-4 pb-3 border-t">
        <div className="pt-3 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">Tổng cộng</span>
          <span className="text-xl font-bold text-gray-900">
            {Number(order.totalAmount).toLocaleString()}₫
          </span>
        </div>
      </div>

      {/* Actions */}
      {isPending && onAccept && onReject && (
        <div className="px-4 pb-4 flex gap-2 border-t bg-gray-50">
          <Button
            onClick={() => onReject(order.id)}
            disabled={isLoading}
            variant="outline"
            className="flex-1 h-10 mt-3 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
          >
            <X className="w-4 h-4 mr-1.5" />
            Từ chối
          </Button>
          <Button
            onClick={() => onAccept(order.id)}
            disabled={isLoading}
            className="flex-1 h-10 mt-3 bg-emerald-600 hover:bg-emerald-700"
          >
            <Check className="w-4 h-4 mr-1.5" />
            Chấp nhận
          </Button>
        </div>
      )}

      {isReady && onServe && (
        <div className="px-4 pb-4 border-t bg-gray-50">
          <Button
            onClick={() => onServe(order.id)}
            disabled={isLoading}
            className="w-full h-10 mt-3 bg-blue-600 hover:bg-blue-700"
          >
            <Check className="w-4 h-4 mr-1.5" />
            Đánh dấu đã phục vụ
          </Button>
        </div>
      )}

      {/* Accept New Items Button - for existing orders with new pending items */}
      {isExistingOrderWithNewItems && onAcceptItems && (
        <div className="px-4 pb-4 border-t bg-amber-50">
          <Button
            onClick={() => onAcceptItems(order.id)}
            disabled={isLoading}
            className="w-full h-10 mt-3 bg-amber-600 hover:bg-amber-700"
          >
            <Check className="w-4 h-4 mr-1.5" />
            Xác nhận món mới ({order.items.filter(i => i.status === 'pending').length} món)
          </Button>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  const navigate = useNavigate();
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
    (o) => ![OrderStatus.COMPLETED, OrderStatus.CANCELLED].includes(o.status)
  );
  
  // Orders with new pending items (not in pending status but have pending items)
  const ordersWithNewItems = orders.filter(
    (o) => o.status !== OrderStatus.PENDING && o.items?.some(item => item.status === 'pending')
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
    ...ordersWithNewItems.filter(o => !pendingOrders.find(p => p.id === o.id))
  ];

  const displayedOrders =
    orderFilter === 'pending'
      ? ordersNeedingAttention
      : orderFilter === 'ready'
        ? readyOrders
        : activeOrders;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(paths.staff.waiter)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Quản lý đơn hàng</h1>
              <p className="text-sm text-gray-600 mt-0.5">Xác nhận và phục vụ đơn hàng</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-t">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex gap-1">
              <button
                onClick={() => setOrderFilter('pending')}
                className={cn(
                  'relative px-4 py-3 text-sm font-semibold transition-colors',
                  orderFilter === 'pending'
                    ? 'text-amber-600 bg-amber-50'
                    : 'text-gray-600 hover:bg-gray-50'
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
                    ? 'text-emerald-600 bg-emerald-50'
                    : 'text-gray-600 hover:bg-gray-50'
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
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                Tất cả ({activeOrders.length})
                {orderFilter === 'all' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {displayedOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onAccept={orderFilter === 'pending' ? handleAcceptOrder : undefined}
                onReject={orderFilter === 'pending' ? handleRejectOrder : undefined}
                onServe={orderFilter === 'ready' ? handleMarkAsServed : undefined}
                onAcceptItems={handleAcceptItems}
                isLoading={acceptOrder.isPending || rejectOrder.isPending || markAsServed.isPending || acceptOrderItems.isPending}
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
    </div>
  );
}
