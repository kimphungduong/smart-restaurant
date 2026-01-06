import { useState } from 'react';
import { toast } from 'sonner';
import { OrderCard } from '@/components/order-card';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useWaiterOrders } from '@/hooks';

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

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await acceptOrder.mutateAsync(orderId);
      toast.success('Đã chấp nhận đơn hàng!');
    } catch (error) {
      toast.error('Không thể chấp nhận đơn hàng');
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
      toast.error('Không thể từ chối đơn hàng');
      console.error(error);
    }
  };

  const handleMarkAsServed = async (orderId: string) => {
    try {
      await markAsServed.mutateAsync(orderId);
      toast.success('Đã đánh dấu đơn hàng đã phục vụ!');
    } catch (error) {
      toast.error('Không thể cập nhật trạng thái đơn hàng');
      console.error(error);
    }
  };

  return (
    <div className="p-4 md:p-8 scroll-smooth min-h-screen bg-gray-50">
      <div className="mx-auto max-w-[1400px] flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Phục vụ</h1>
            <p className="text-gray-600 mt-1">Quản lý đơn hàng và phục vụ khách hàng</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Đang kết nối</span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="pending" className="relative">
              Chờ xác nhận
              {pendingOrders.length > 0 && (
                <Badge className="ml-2 bg-red-500 text-white">{pendingOrders.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="ready" className="relative">
              Sẵn sàng
              {readyOrders.length > 0 && (
                <Badge className="ml-2 bg-green-500 text-white">{readyOrders.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="active">Tất cả ({activeOrders.length})</TabsTrigger>
          </TabsList>

          {/* Pending Orders Tab */}
          <TabsContent value="pending" className="mt-6">
            {isPendingLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : pendingOrders.length === 0 ? (
              <Alert>
                <AlertDescription className="text-center py-8">
                  <span className="material-symbols-outlined text-5xl text-gray-400 mb-4 block">
                    inbox
                  </span>
                  <p className="text-gray-600">Không có đơn hàng chờ xác nhận</p>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          </TabsContent>

          {/* Ready Orders Tab */}
          <TabsContent value="ready" className="mt-6">
            {readyOrders.length === 0 ? (
              <Alert>
                <AlertDescription className="text-center py-8">
                  <span className="material-symbols-outlined text-5xl text-gray-400 mb-4 block">
                    check_circle
                  </span>
                  <p className="text-gray-600">Không có đơn hàng sẵn sàng phục vụ</p>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          </TabsContent>

          {/* Active Orders Tab */}
          <TabsContent value="active" className="mt-6">
            {activeOrders.length === 0 ? (
              <Alert>
                <AlertDescription className="text-center py-8">
                  <span className="material-symbols-outlined text-5xl text-gray-400 mb-4 block">
                    list_alt
                  </span>
                  <p className="text-gray-600">Không có đơn hàng đang hoạt động</p>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOrders.map((order) => (
                  <OrderCard key={order.id} order={order} showActions={false} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Reject Order Dialog */}
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Từ chối đơn hàng</DialogTitle>
              <DialogDescription>Vui lòng nhập lý do từ chối đơn hàng này</DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Textarea
                placeholder="Nhập lý do từ chối..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
              />
            </div>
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
                variant="destructive"
                onClick={confirmRejectOrder}
                disabled={rejectOrder.isPending}
              >
                Xác nhận từ chối
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
