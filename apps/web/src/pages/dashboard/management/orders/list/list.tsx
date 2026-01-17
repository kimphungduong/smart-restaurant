import { useState } from 'react';
import { Container } from '@/components/container';
import { OrderCard, type Order } from './components/order-card';
import { OrderDetailsModal, type OrderWithDetails } from './components/order-details-modal';
import { useOrders } from '@/hooks/api/orders';

export function OrderList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: orders = [], isLoading } = useOrders();

  const handleViewDetail = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  // Map API data to component Order type if necessary and filter
  const processedOrders = orders.map((order: any) => {
     // Calculate derived fields if backend doesn't provide them nicely
     // Assuming backend provides 'items' with 'menuItem' relation
     const items = order.items?.map((item: any) => ({
        id: item.id,
        name: item.menuItem?.name || 'Unknown Item',
        quantity: item.quantity,
        price: Number(item.price), // Unit price stored
        note: item.notes,
        modifiers: item.modifiers?.map((m: any) => m.name), // Adjust based on actual modifier structure
     })) || [];

     const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
     const tax = subtotal * 0.08; // Example 8% VAT
     const discount = 0; // Placeholder

     return {
        id: order.id,
        tableId: order.tableId,
        tableName: order.table ? `Bàn ${order.table.tableNumber}` : `Mang về`, // Fallback for takeaway or deleted table
        status: order.status,
        totalAmount: Number(order.totalAmount),
        itemsCount: items.length,
        createdAt: order.createdAt,
        subtotal,
        tax,
        discount,
        items
     } as OrderWithDetails; // Cast to Extended Order type
  });


  const filteredOrders = processedOrders.filter((order) => {
    const matchesSearch =
      (order.tableName && order.tableName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (order.id && order.id.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Exact status match or 'all'
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Sorting
  filteredOrders.sort((a, b) => {
      switch (sortBy) {
          case 'newest':
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          case 'oldest':
              return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          case 'amount-high':
              return b.totalAmount - a.totalAmount;
          case 'amount-low':
              return a.totalAmount - b.totalAmount;
          default:
              return 0;
      }
  });

  const statuses = [
      { value: 'all', label: 'Tất cả' },
      { value: 'pending', label: 'Chờ xác nhận' },
      { value: 'accepted', label: 'Đã nhận' },
      { value: 'preparing', label: 'Đang nấu' },
      { value: 'ready', label: 'Sẵn sàng' },
      { value: 'served', label: 'Đã phục vụ' },
      { value: 'completed', label: 'Đã thanh toán' },
      { value: 'cancelled', label: 'Đã hủy' },
  ];

  if (isLoading) {
      return (
          <Container>
              <div className="flex h-[50vh] w-full items-center justify-center">
                  <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
          </Container>
      );
  }

  return (
    <Container>
      <div className="relative flex w-full bg-background-light dark:bg-background-dark">
        <div className="flex-1 flex flex-col">
          <div>
            <div className="mx-auto max-w-400 flex flex-col">
              {/* Filters */}
              <div className="flex flex-col gap-4 bg-white dark:bg-[#1a1613] p-4 border border-[#f0eeeb] dark:border-[#332d29] mb-6">
                 {/* Status Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {statuses.map((status) => (
                    <button
                      key={status.value}
                      onClick={() => setSelectedStatus(status.value)}
                      className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                        selectedStatus === status.value
                          ? 'bg-primary text-white'
                          : 'bg-[#f5f2f0] dark:bg-[#2c2520] text-text-secondary hover:bg-[#e6e2de] dark:hover:bg-[#362e29]'
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>

                {/* Search and Sort */}
                <div className="flex flex-col lg:flex-row gap-3">
                  <label className="flex h-11 flex-1 items-center gap-3 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] px-3 transition-all focus-within:ring-2 focus-within:ring-primary/50">
                    <span className="material-symbols-outlined text-text-secondary">search</span>
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-full w-full flex-1 bg-transparent text-text-main dark:text-white placeholder:text-text-secondary focus:outline-none text-sm"
                      placeholder="Tìm kiếm theo tên bàn, mã đơn..."
                    />
                  </label>
                  <div className="flex gap-3">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="h-11 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] px-4 text-sm font-medium text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="newest">Mới nhất</option>
                      <option value="oldest">Cũ nhất</option>
                      <option value="amount-high">Giá trị: Cao-Thấp</option>
                      <option value="amount-low">Giá trị: Thấp-Cao</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Orders Grid */}
              {filteredOrders.length === 0 ? (
                 <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-[#e6e2de] dark:border-[#332d29] rounded-3xl bg-white/50 dark:bg-[#1a1613]/50">
                   <div className="size-32 bg-[#f5f2f0] dark:bg-[#2c2520] rounded-full flex items-center justify-center mb-6 shadow-inner">
                     <span className="material-symbols-outlined text-6xl text-text-secondary/50">
                       receipt_long
                     </span>
                   </div>
                   <h3 className="text-xl font-bold text-text-main dark:text-white mb-2">
                     Không tìm thấy đơn hàng nào
                   </h3>
                   <p className="text-text-secondary max-w-sm mb-8">
                      Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác
                   </p>
                 </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
                  {filteredOrders.map((order) => (
                    <OrderCard key={order.id} order={order} onViewDetail={handleViewDetail} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Order Details Modal */}
      <OrderDetailsModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        order={selectedOrder as any} 
      />
    </Container>
  );
}
