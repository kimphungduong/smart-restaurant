import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { billApi, CreateBillData } from '@/api/bill.api';
import { TableWithOrders, waiterApi } from '@/api/waiter.api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function TablesView() {
  const [selectedTable, setSelectedTable] = useState<TableWithOrders | null>(null);
  const [createBillDialogOpen, setCreateBillDialogOpen] = useState(false);
  const [isCreatingBill, setIsCreatingBill] = useState(false);

  const {
    data: tables = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['assigned-tables'],
    queryFn: waiterApi.getAssignedTables,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  const handleCreateBill = async (table: TableWithOrders) => {
    if (table.activeOrders.length === 0) {
      toast.error('Không có đơn hàng nào để tạo hóa đơn');
      return;
    }

    // Only create bill for served orders
    const servedOrders = table.activeOrders.filter((order) => order.status === 'served');
    if (servedOrders.length === 0) {
      toast.error('Chưa có đơn nào được phục vụ. Vui lòng đánh dấu đơn đã phục vụ trước.');
      return;
    }

    setSelectedTable(table);
    setCreateBillDialogOpen(true);
  };

  const confirmCreateBill = async () => {
    if (!selectedTable) return;

    try {
      setIsCreatingBill(true);

      // Get the most recent served order
      const servedOrders = selectedTable.activeOrders.filter((order) => order.status === 'served');
      const latestOrder = servedOrders[servedOrders.length - 1];

      const billData: CreateBillData = {
        orderId: latestOrder.id,
        tableId: selectedTable.tableId,
        subtotal: selectedTable.totalAmount,
        tax: selectedTable.totalAmount * 0.1, // 10% tax
        notes: `Bill for table ${selectedTable.tableNumber}`,
      };

      await billApi.createBill(billData);
      toast.success('✅ Đã tạo hóa đơn thành công!');
      setCreateBillDialogOpen(false);
      refetch();
    } catch (error: any) {
      console.error('Create bill error:', error);
      toast.error(error.response?.data?.message || 'Không thể tạo hóa đơn');
    } finally {
      setIsCreatingBill(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <span className="text-4xl">🍽️</span>
        </div>
        <p className="text-lg font-semibold text-gray-900 mb-1">Chưa có bàn nào</p>
        <p className="text-sm text-gray-500 text-center">
          Các bàn có đơn hàng đang hoạt động sẽ hiện ở đây
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {tables.map((table) => {
          const servedOrders = table.activeOrders.filter((order) => order.status === 'served');
          const canCreateBill = servedOrders.length > 0;

          return (
            <div
              key={table.tableId}
              className="bg-white rounded-2xl shadow-lg border-2 border-purple-100 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-white/95 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                      <div className="text-center">
                        <MapPin className="w-5 h-5 text-purple-600 mx-auto mb-0.5" />
                        <span className="text-xs font-bold text-gray-900">{table.tableNumber}</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-black text-white text-xl">Bàn {table.tableNumber}</h3>
                      <p className="text-white/90 text-sm font-medium">
                        {table.orderCount} đơn hàng
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Orders Summary */}
              <div className="p-4 space-y-2">
                {table.activeOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">#{order.id.slice(0, 8)}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {order.items.length} món • {order.status}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">
                        {Number(order.totalAmount).toLocaleString()}₫
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="px-4 pb-3 border-t">
                <div className="pt-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Tổng cộng</span>
                  <span className="text-xl font-bold text-orange-600">
                    {table.totalAmount.toLocaleString()}đ
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="px-4 pb-4">
                <Button
                  onClick={() => handleCreateBill(table)}
                  disabled={!canCreateBill}
                  className="w-full h-10 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300"
                >
                  <Receipt className="w-4 h-4 mr-2" />
                  Tạo hóa đơn
                </Button>
                {!canCreateBill && (
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Đánh dấu đơn đã phục vụ trước khi tạo hóa đơn
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Bill Confirmation Dialog */}
      <Dialog open={createBillDialogOpen} onOpenChange={setCreateBillDialogOpen}>
        <DialogContent className="mx-4 rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-lg">Tạo hóa đơn</DialogTitle>
            <DialogDescription className="text-sm">
              Xác nhận tạo hóa đơn cho Bàn {selectedTable?.tableNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedTable && (
            <div className="space-y-2 py-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Số đơn hàng:</span>
                <span className="font-medium">{selectedTable.orderCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tổng tiền:</span>
                <span className="font-medium">{selectedTable.totalAmount.toLocaleString()}₫</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Thuế (10%):</span>
                <span className="font-medium">
                  {(selectedTable.totalAmount * 0.1).toLocaleString()}₫
                </span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="font-semibold">Thành tiền:</span>
                <span className="font-bold text-lg text-purple-600">
                  {(selectedTable.totalAmount * 1.1).toLocaleString()}₫
                </span>
              </div>
            </div>
          )}
          <DialogFooter className="flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setCreateBillDialogOpen(false)}
              disabled={isCreatingBill}
              className="flex-1 h-10"
            >
              Hủy
            </Button>
            <Button
              onClick={confirmCreateBill}
              disabled={isCreatingBill}
              className="flex-1 h-10 bg-purple-600 hover:bg-purple-700"
            >
              {isCreatingBill ? 'Đang tạo...' : 'Xác nhận'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
