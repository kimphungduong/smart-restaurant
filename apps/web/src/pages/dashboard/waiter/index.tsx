import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Check, Clock, MapPin, Smartphone, X } from 'lucide-react';
import { toast } from 'sonner';
import { Order, OrderStatus } from '@/api/entities';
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
  isLoading,
}: {
  order: Order;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onServe?: (id: string) => void;
  isLoading?: boolean;
}) {
  const timeAgo = formatDistanceToNow(new Date(order.createdAt), {
    addSuffix: true,
    locale: vi,
  });

  const isPending = order.status === OrderStatus.PENDING;
  const isReady = order.status === OrderStatus.READY;

  return (
    <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-100 hover:shadow-2xl hover:border-orange-200 transition-all duration-300 overflow-hidden">
      {/* Header with gradient */}
      <div className="relative bg-gradient-to-br from-orange-500 via-orange-600 to-red-500 px-5 py-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {order.tableId ? (
              <div className="w-14 h-14 bg-white/95 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <div className="text-center">
                  <MapPin className="w-5 h-5 text-orange-600 mx-auto mb-0.5" />
                  <span className="text-xs font-bold text-gray-900">{order.tableId}</span>
                </div>
              </div>
            ) : (
              <div className="w-14 h-14 bg-white/95 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <Smartphone className="w-7 h-7 text-blue-600" />
              </div>
            )}
            <div>
              <h3 className="font-black text-white text-xl tracking-tight">
                {order.tableId ? `Bàn ${order.tableId}` : 'Đơn Online'}
              </h3>
              <div className="flex items-center gap-1.5 text-white/90 text-sm mt-0.5">
                <Clock className="w-3.5 h-3.5" />
                <span className="font-medium">{timeAgo}</span>
              </div>
            </div>
          </div>
          {isPending && (
            <div className="bg-yellow-400 text-yellow-900 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg animate-pulse">
              🔔 MỚI
            </div>
          )}
          {isReady && (
            <div className="bg-green-400 text-green-900 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
              ✨ Sẵn sàng
            </div>
          )}
        </div>
      </div>

      {/* Items with images */}
      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {order.items.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="flex gap-3 p-3 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200 hover:border-orange-300 hover:shadow-md transition-all"
          >
            {/* Food Image */}
            <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 shadow-md">
              {item.menuItem?.imageUrl ? (
                <>
                  <img
                    src={item.menuItem.imageUrl}
                    alt={item.menuItem.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-1 right-1 bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-lg">
                    {item.quantity}
                  </div>
                </>
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                  <span className="text-2xl">🍽️</span>
                </div>
              )}
            </div>

            {/* Item Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="font-bold text-gray-900 leading-tight">
                    {item.menuItem?.name || 'Món ăn'}
                  </p>
                  {item.menuItem?.description && (
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                      {item.menuItem.description}
                    </p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-orange-600 text-lg">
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
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.modifiers.map((mod, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium"
                    >
                      <span className="w-1 h-1 bg-purple-500 rounded-full"></span>
                      {mod.optionName}
                    </span>
                  ))}
                </div>
              )}

              {/* Notes */}
              {item.notes && (
                <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  <p className="text-xs text-amber-800">
                    <span className="font-semibold">💬 Ghi chú:</span> {item.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Order Notes */}
      {order.notes && (
        <div className="px-4 pb-3">
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-3 shadow-sm">
            <p className="text-sm text-blue-900">
              <span className="font-bold">📝 Ghi chú chung:</span> {order.notes}
            </p>
          </div>
        </div>
      )}

      {/* Total */}
      <div className="px-4 pb-4">
        <div className="bg-gradient-to-r from-orange-50 via-red-50 to-orange-50 border-2 border-orange-200 rounded-xl p-4 shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">
              Tổng cộng
            </span>
            <span className="text-2xl font-black text-orange-600">
              {Number(order.totalAmount).toLocaleString()}₫
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      {isPending && onAccept && onReject && (
        <div className="px-4 pb-4 flex gap-3">
          <Button
            onClick={() => onReject(order.id)}
            disabled={isLoading}
            variant="outline"
            className="flex-1 h-12 border-2 border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400 font-bold shadow-sm"
          >
            <X className="w-5 h-5 mr-1.5" />
            Từ chối
          </Button>
          <Button
            onClick={() => onAccept(order.id)}
            disabled={isLoading}
            className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-bold shadow-lg text-white"
          >
            <Check className="w-5 h-5 mr-1.5" />
            Chấp nhận
          </Button>
        </div>
      )}

      {isReady && onServe && (
        <div className="px-4 pb-4">
          <Button
            onClick={() => onServe(order.id)}
            disabled={isLoading}
            className="w-full h-12 bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 hover:from-orange-700 hover:via-red-700 hover:to-orange-700 font-bold shadow-lg text-white"
          >
            ✅ Đã phục vụ xong
          </Button>
        </div>
      )}
    </div>
  );
}

export default function WaiterDashboard() {
  const {
    pendingOrders,
    readyOrders,
    activeOrders,
    isPendingLoading,
    acceptOrder,
    rejectOrder,
    markAsServed,
  } = useWaiterOrders();

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'ready' | 'all'>('pending');

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await acceptOrder.mutateAsync(orderId);
      toast.success('✅ Đã chấp nhận đơn hàng');
    } catch (error) {
      toast.error('❌ Không thể chấp nhận');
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Waiter</h1>
              <p className="text-xs text-gray-500">Quản lý đơn hàng</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-green-700">Online</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-t">
          <button
            onClick={() => setActiveTab('pending')}
            className={cn(
              'flex-1 py-3 text-sm font-semibold relative',
              activeTab === 'pending'
                ? 'text-orange-600 bg-orange-50'
                : 'text-gray-600 hover:bg-gray-50'
            )}
          >
            Chờ xác nhận
            {pendingOrders.length > 0 && (
              <Badge className="ml-1.5 bg-red-500 text-white hover:bg-red-500 h-5 px-1.5 text-xs">
                {pendingOrders.length}
              </Badge>
            )}
            {activeTab === 'pending' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('ready')}
            className={cn(
              'flex-1 py-3 text-sm font-semibold relative',
              activeTab === 'ready'
                ? 'text-green-600 bg-green-50'
                : 'text-gray-600 hover:bg-gray-50'
            )}
          >
            Sẵn sàng
            {readyOrders.length > 0 && (
              <Badge className="ml-1.5 bg-green-500 text-white hover:bg-green-500 h-5 px-1.5 text-xs">
                {readyOrders.length}
              </Badge>
            )}
            {activeTab === 'ready' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={cn(
              'flex-1 py-3 text-sm font-semibold relative',
              activeTab === 'all' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'
            )}
          >
            Tất cả ({activeOrders.length})
            {activeTab === 'all' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4 pb-20">
        {/* Pending Tab */}
        {activeTab === 'pending' && (
          <>
            {isPendingLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
              </div>
            ) : pendingOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-4xl">📋</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 mb-1">Không có đơn mới</p>
                <p className="text-sm text-gray-500">Đơn hàng mới sẽ hiện ở đây</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onAccept={handleAcceptOrder}
                    onReject={handleRejectOrder}
                    isLoading={acceptOrder.isPending || rejectOrder.isPending}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Ready Tab */}
        {activeTab === 'ready' && (
          <>
            {readyOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-4xl">🍽️</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 mb-1">Chưa có món sẵn sàng</p>
                <p className="text-sm text-gray-500">Món từ bếp sẽ hiện ở đây</p>
              </div>
            ) : (
              <div className="space-y-4">
                {readyOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onServe={handleMarkAsServed}
                    isLoading={markAsServed.isPending}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* All Tab */}
        {activeTab === 'all' && (
          <>
            {activeOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-4xl">📝</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 mb-1">Không có đơn hàng</p>
                <p className="text-sm text-gray-500">Tất cả đơn đang hoạt động</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="mx-4 rounded-xl">
          <DialogHeader>
            <DialogTitle>Từ chối đơn hàng</DialogTitle>
            <DialogDescription>Nhập lý do từ chối</DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="VD: Hết nguyên liệu..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={3}
            className="resize-none"
          />
          <DialogFooter className="flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setRejectionReason('');
              }}
              className="flex-1"
            >
              Hủy
            </Button>
            <Button
              onClick={confirmRejectOrder}
              disabled={rejectOrder.isPending || !rejectionReason.trim()}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              Từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
