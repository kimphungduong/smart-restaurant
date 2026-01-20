import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, Receipt, Users, Check, Clock, MapPin } from 'lucide-react';
// import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { billApi, CreateBillData } from '@/api/bill.api';
import { TableWithOrders, waiterApi } from '@/api/waiter.api';
import { Button } from '@/components/ui/button';

import { Page } from '@/components/page';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { paths } from '@/routes/paths';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type TableFilter = 'all' | 'occupied' | 'empty';

export default function TablesPage() {
  // const navigate = useNavigate(); // Removed unused
  const [selectedTable, setSelectedTable] = useState<TableWithOrders | null>(null);
  const [createBillDialogOpen, setCreateBillDialogOpen] = useState(false);
  const [isCreatingBill, setIsCreatingBill] = useState(false);
  const [filter, setFilter] = useState<TableFilter>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('all');

  // Get all tables
  const { data: allTables = [], isLoading: isLoadingTables } = useQuery({
    queryKey: ['all-tables'],
    queryFn: waiterApi.getAllTables,
    refetchInterval: 10000,
  });

  // Get tables with active orders
  const { data: activeTables = [], refetch } = useQuery({
    queryKey: ['assigned-tables'],
    queryFn: waiterApi.getAssignedTables,
    refetchInterval: 5000,
  });

  // Map to quickly check which tables have orders
  const activeTableMap = new Map(
    activeTables.map((t) => [t.tableId, t])
  );

  const occupiedCount = allTables.filter((t) => t.status === 'occupied' || t.status === 'reserved').length;
  const emptyCount = allTables.filter((t) => t.status === 'available').length;

  // Get unique zones from tables
  const uniqueZones = Array.from(new Set(
    allTables
      .filter((t) => t.location)
      .map((t) => t.location)
  )).sort();

  // Filter tables based on status AND zone
  const filteredTables = allTables
    .filter((t) => t.status !== 'inactive')
    .filter((table) => {
      // Status filter
      if (filter === 'occupied') {
        const isOccupied = table.status === 'occupied' || table.status === 'reserved';
        if (!isOccupied) return false;
      } else if (filter === 'empty') {
        const isOccupied = table.status === 'occupied' || table.status === 'reserved';
        if (isOccupied) return false;
      }
      // Zone filter
      if (zoneFilter !== 'all' && table.location !== zoneFilter) return false;
      return true;
    });

  const handleCreateBill = async (tableData: TableWithOrders) => {
    if (tableData.activeOrders.length === 0) {
      toast.error('Không có đơn hàng nào để tạo hóa đơn');
      return;
    }

    const servedOrders = tableData.activeOrders.filter((order) => order.status === 'served');
    if (servedOrders.length === 0) {
      toast.error('Chưa có đơn hàng nào đã phục vụ xong');
      return;
    }

    setSelectedTable(tableData);
    setCreateBillDialogOpen(true);
  };

  const confirmCreateBill = async () => {
    if (!selectedTable) return;

    setIsCreatingBill(true);
    try {
      const servedOrders = selectedTable.activeOrders.filter((order) => order.status === 'served');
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

  const isLoading = isLoadingTables;
  


  return (
    <Page title="Quản lý bàn ăn">


      {/* Filter Section */}
      <div className="mb-6 space-y-3">
        {/* Status Tabs */}
        <div className="border-b">
          <div className="flex gap-1">
            <button
              onClick={() => setFilter('all')}
              className={cn(
                'relative px-4 py-3 text-sm font-semibold transition-colors',
                filter === 'all'
                  ? 'text-purple-600 bg-purple-50 rounded-t-lg'
                  : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
              )}
            >
              Tất cả ({allTables.filter((t) => t.status !== 'inactive').length})
              {filter === 'all' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>
              )}
            </button>
            <button
              onClick={() => setFilter('occupied')}
              className={cn(
                'relative px-4 py-3 text-sm font-semibold transition-colors flex items-center gap-2',
                filter === 'occupied'
                  ? 'text-orange-600 bg-orange-50 rounded-t-lg'
                  : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
              )}
            >
              <Users className="w-4 h-4" />
              Có khách ({occupiedCount})
              {filter === 'occupied' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600"></div>
              )}
            </button>
            <button
              onClick={() => setFilter('empty')}
              className={cn(
                'relative px-4 py-3 text-sm font-semibold transition-colors flex items-center gap-2',
                filter === 'empty'
                  ? 'text-green-600 bg-green-50 rounded-t-lg'
                  : 'text-gray-600 hover:bg-gray-50 rounded-t-lg'
              )}
            >
              <Check className="w-4 h-4" />
              Trống ({emptyCount})
              {filter === 'empty' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600"></div>
              )}
            </button>
          </div>
        </div>

        {/* Zone Filter - Separate Row */}
        {uniqueZones.length > 0 && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">Khu vực:</span>
            <Select value={zoneFilter} onValueChange={setZoneFilter}>
              <SelectTrigger className="w-[160px] h-9 text-sm font-medium">
                <SelectValue placeholder="Tất cả khu vực" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả khu vực</SelectItem>
                {uniqueZones.map((zone) => (
                  <SelectItem key={zone} value={zone!}>{zone}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
            <LayoutGrid className="w-16 h-16 text-gray-400 mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">
              {filter === 'occupied' && 'Không có bàn nào đang có khách'}
              {filter === 'empty' && 'Không có bàn trống'}
              {filter === 'all' && 'Không có bàn nào'}
            </p>
            <p className="text-sm text-gray-500">
              {filter === 'occupied' && 'Các bàn có đơn hàng sẽ hiển thị tại đây'}
              {filter === 'empty' && 'Các bàn trống sẽ hiển thị tại đây'}
              {filter === 'all' && 'Vui lòng thêm bàn trong phần quản lý'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredTables.map((table) => {
              const tableData = activeTableMap.get(table.id);
              const isOccupied = table.status === 'occupied' || table.status === 'reserved';
              const hasOrders = !!tableData;
              const canCreateBill = tableData?.activeOrders.some((o) => o.status === 'served');

              return (
                <div
                  key={table.id}
                  className={cn(
                    'group relative bg-white rounded-xl border-2 overflow-hidden transition-all hover:shadow-lg cursor-pointer',
                    isOccupied ? 'border-orange-300 bg-orange-50' : 'border-gray-200 hover:border-green-300'
                  )}
                >
                  {/* Status Indicator */}
                  <div
                    className={cn(
                      'absolute top-2 right-2 w-3 h-3 rounded-full',
                      isOccupied ? 'bg-orange-500 animate-pulse' : 'bg-green-500'
                    )}
                  />

                  {/* Table Content */}
                  <div className="p-4 text-center">
                    <div
                      className={cn(
                        'w-16 h-16 mx-auto rounded-xl flex items-center justify-center mb-3',
                        isOccupied ? 'bg-orange-100' : 'bg-gray-100'
                      )}
                    >
                      <LayoutGrid
                        className={cn(
                          'w-8 h-8',
                          isOccupied ? 'text-orange-600' : 'text-gray-400'
                        )}
                      />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Bàn {table.tableNumber}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {table.capacity} chỗ {table.location && `• ${table.location}`}
                    </p>

                    {/* Status Badge */}
                    <div
                      className={cn(
                        'inline-flex items-center gap-1 mt-3 px-2.5 py-1 rounded-full text-xs font-semibold',
                        isOccupied
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-green-100 text-green-700'
                      )}
                    >
                      {isOccupied ? (
                        <>
                          <Users className="w-3 h-3" />
                          {hasOrders ? `${tableData?.orderCount} đơn` : 'Có khách'}
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" />
                          Trống
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions for occupied tables */}
                  {isOccupied && hasOrders && tableData && (
                    <div className="px-3 pb-3">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCreateBill(tableData);
                        }}
                        disabled={!canCreateBill}
                        size="sm"
                        className={cn(
                          'w-full text-xs',
                          canCreateBill
                            ? 'bg-purple-600 hover:bg-purple-700'
                            : 'bg-gray-300 cursor-not-allowed'
                        )}
                      >
                        <Receipt className="w-3 h-3 mr-1" />
                        Tạo hóa đơn
                      </Button>
                      {!canCreateBill && (
                        <p className="text-[10px] text-gray-400 text-center mt-1 flex items-center justify-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          Đang chờ phục vụ
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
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
                      <span className="text-xl font-bold text-orange-600">
                        {(orderTotal * 1.1).toLocaleString()}đ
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
    </Page>
  );
}
