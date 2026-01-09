import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, LayoutGrid, Receipt } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
import { paths } from '@/routes/paths';

export default function TablesPage() {
  const navigate = useNavigate();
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
    refetchInterval: 5000,
  });

  const handleCreateBill = async (table: TableWithOrders) => {
    if (table.activeOrders.length === 0) {
      toast.error('Không có đơn hàng nào để tạo hóa đơn');
      return;
    }

    const servedOrders = table.activeOrders.filter((order) => order.status === 'served');
    if (servedOrders.length === 0) {
      toast.error('Chưa có đơn hàng nào đã phục vụ xong');
      return;
    }

    setSelectedTable(table);
    setCreateBillDialogOpen(true);
  };

  const confirmCreateBill = async () => {
    if (!selectedTable) return;

    setIsCreatingBill(true);
    try {
      const servedOrders = selectedTable.activeOrders.filter((order) => order.status === 'served');

      // Create bill for the first served order only
      // Each order gets its own bill
      const order = servedOrders[0];
      const subtotal = Number(order.totalAmount);
      const tax = subtotal * 0.1;

      const billData: CreateBillData = {
        orderId: order.id,
        tableId: selectedTable.tableId,
        subtotal,
        tax,
      };

      await billApi.createBill(billData);
      toast.success('✅ Tạo hóa đơn thành công');
      setCreateBillDialogOpen(false);
      refetch();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể tạo hóa đơn');
      console.error(error);
    } finally {
      setIsCreatingBill(false);
    }
  };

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
              <h1 className="text-2xl font-bold text-gray-900">Quản lý bàn ăn</h1>
              <p className="text-sm text-gray-600 mt-0.5">
                Theo dõi bàn ăn và tạo hóa đơn thanh toán
              </p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-lg">
              <LayoutGrid className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-semibold text-purple-900">{tables.length} bàn</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
          </div>
        ) : tables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
            <LayoutGrid className="w-16 h-16 text-gray-400 mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">Không có bàn đang hoạt động</p>
            <p className="text-sm text-gray-500">Bàn có đơn hàng sẽ hiển thị tại đây</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tables.map((table) => (
              <div
                key={table.tableId}
                className="bg-white rounded-2xl border border-gray-200 hover:shadow-xl transition-all overflow-hidden"
              >
                {/* Table Header */}
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                  <div className="relative">
                    <div className="flex items-center justify-between mb-3">
                      <div className="inline-flex p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                        <LayoutGrid className="w-5 h-5" />
                      </div>
                      <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold">
                        {table.orderCount} đơn
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold mb-1">Bàn {table.tableNumber}</h3>
                    <p className="text-white/90 text-sm">Đang phục vụ</p>
                  </div>
                </div>

                {/* Table Stats */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-sm text-gray-600">Số đơn hàng</span>
                    <span className="text-lg font-bold text-gray-900">{table.orderCount}</span>
                  </div>

                  {/* Order List with individual totals */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase">Danh sách đơn</p>
                    {table.activeOrders.map((order) => (
                      <div key={order.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-gray-700">
                            #{order.id.slice(0, 8)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${
                              order.status === 'served'
                                ? 'bg-emerald-100 text-emerald-700'
                                : order.status === 'ready'
                                  ? 'bg-blue-100 text-blue-700'
                                  : order.status === 'preparing'
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {order.status === 'served'
                              ? 'Đã phục vụ'
                              : order.status === 'ready'
                                ? 'Sẵn sàng'
                                : order.status === 'preparing'
                                  ? 'Đang nấu'
                                  : 'Đang xử lý'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Tổng tiền</span>
                          <span className="text-sm font-bold text-purple-600">
                            {Number(order.totalAmount).toLocaleString()}₫
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total for all orders */}
                  <div className="pt-4 border-t flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">Tổng cộng</span>
                    <span className="text-2xl font-bold text-purple-600">
                      {table.totalAmount.toLocaleString()}₫
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <div className="px-6 pb-6">
                  <Button
                    onClick={() => handleCreateBill(table)}
                    className="w-full bg-purple-600 hover:bg-purple-700 h-11"
                    disabled={!table.activeOrders.some((o) => o.status === 'served')}
                  >
                    <Receipt className="w-4 h-4 mr-2" />
                    Tạo hóa đơn cho đơn đã phục vụ
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Bill Dialog */}
      <Dialog open={createBillDialogOpen} onOpenChange={setCreateBillDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo hóa đơn</DialogTitle>
            <DialogDescription>
              Xác nhận tạo hóa đơn cho bàn {selectedTable?.tableNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedTable &&
            (() => {
              const servedOrders = selectedTable.activeOrders.filter((o) => o.status === 'served');
              const firstOrder = servedOrders[0];
              const orderTotal = Number(firstOrder?.totalAmount || 0);

              return (
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                      <span className="font-semibold">Lưu ý:</span> Hóa đơn sẽ được tạo cho đơn đầu
                      tiên đã phục vụ (#{firstOrder?.id.slice(0, 8)})
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Mã đơn</span>
                      <span className="font-semibold text-gray-900">
                        #{firstOrder?.id.slice(0, 8)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tạm tính</span>
                      <span className="font-semibold text-gray-900">
                        {orderTotal.toLocaleString()}₫
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Thuế VAT (10%)</span>
                      <span className="font-semibold text-gray-900">
                        {(orderTotal * 0.1).toLocaleString()}₫
                      </span>
                    </div>
                    <div className="pt-2 border-t flex justify-between">
                      <span className="font-semibold text-gray-900">Tổng cộng</span>
                      <span className="text-xl font-bold text-purple-600">
                        {(orderTotal * 1.1).toLocaleString()}₫
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateBillDialogOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={confirmCreateBill}
              disabled={isCreatingBill}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isCreatingBill ? 'Đang tạo...' : 'Xác nhận tạo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
