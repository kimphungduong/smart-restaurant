import { useMemo, useState } from 'react';
import { Container } from '@/components/container';
import { useOrders } from '@/hooks/api/orders';
import { OrderDetailsModal, type OrderWithDetails } from './components/order-details-modal';

// Format price helper
const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN').format(price) + 'đ';

// Format date helper
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
  };
};

// Status configuration
const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  pending: { label: 'Chờ xác nhận', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  accepted: { label: 'Đã nhận', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  preparing: { label: 'Đang nấu', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  ready: { label: 'Sẵn sàng', color: 'text-cyan-600', bgColor: 'bg-cyan-100' },
  served: { label: 'Đã phục vụ', color: 'text-teal-600', bgColor: 'bg-teal-100' },
  completed: { label: 'Hoàn tất', color: 'text-green-600', bgColor: 'bg-green-100' },
  cancelled: { label: 'Đã hủy', color: 'text-red-600', bgColor: 'bg-red-100' },
};

// Stat Card Component
function StatCard({
  title,
  value,
  icon,
  bgColor,
  iconColor,
}: {
  title: string;
  value: string | number;
  icon: string;
  bgColor: string;
  iconColor: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-white p-4 border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:scale-105 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600">
      <div
        className={`flex size-14 items-center justify-center rounded-xl ${bgColor} transition-colors duration-300`}
      >
        <span
          className={`material-symbols-outlined text-xl ${iconColor}`}
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
      </div>
      <div>
        <p className="text-sm font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{title}</p>
      </div>
    </div>
  );
}

// Status Badge Component
function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${config.bgColor} ${config.color}`}
    >
      {config.label}
    </span>
  );
}

// Avatar Component
function UserAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const colors = [
    'bg-blue-100 text-blue-600',
    'bg-purple-100 text-purple-600',
    'bg-green-100 text-green-600',
    'bg-orange-100 text-orange-600',
    'bg-pink-100 text-pink-600',
    'bg-cyan-100 text-cyan-600',
  ];
  const colorIndex = name.length % colors.length;

  return (
    <div
      className={`flex size-10 items-center justify-center rounded-full text-sm font-bold ${colors[colorIndex]}`}
    >
      {initials}
    </div>
  );
}

export function OrderList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortColumn, setSortColumn] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 30;

  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: orders = [], isLoading } = useOrders();

  // Process orders
  const processedOrders = useMemo(
    () =>
      orders.map((order: any) => {
        const items =
          order.items?.map((item: any) => ({
            id: item.id,
            name: item.menuItem?.name || 'Unknown Item',
            quantity: item.quantity,
            price: Number(item.price),
            note: item.notes,
            modifiers: item.modifiers?.map((m: any) => m.name),
          })) || [];

        const subtotal = items.reduce(
          (sum: number, item: any) => sum + item.price * item.quantity,
          0
        );

        return {
          id: order.id,
          orderNumber: order.orderNumber || order.id.slice(-6).toUpperCase(),
          tableId: order.tableId,
          tableName: order.table ? `Bàn ${order.table.tableNumber}` : 'Mang về',
          customerName: order.user?.fullName || 'Khách vãng lai',
          status: order.status,
          totalAmount: Number(order.totalAmount),
          itemsCount: items.length,
          createdAt: order.createdAt,
          subtotal,
          tax: subtotal * 0.08,
          discount: 0,
          items,
        } as OrderWithDetails & { customerName: string; orderNumber: string };
      }),
    [orders]
  );

  // Calculate stats
  const stats = useMemo(() => {
    const totalIncome = processedOrders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      income: totalIncome,
      pending: processedOrders.filter((o) => o.status === 'pending').length,
      preparing: processedOrders.filter((o) => o.status === 'preparing').length,
      ready: processedOrders.filter((o) => o.status === 'ready').length,
      completed: processedOrders.filter((o) => o.status === 'completed').length,
      cancelled: processedOrders.filter((o) => o.status === 'cancelled').length,
    };
  }, [processedOrders]);

  // Filter and sort orders
  const filteredOrders = useMemo(() => {
    let result = processedOrders.filter((order) => {
      const matchesSearch =
        order.tableName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortColumn) {
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'totalAmount':
          comparison = a.totalAmount - b.totalAmount;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default:
          comparison = 0;
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [processedOrders, searchQuery, selectedStatus, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const handleViewDetail = (order: OrderWithDetails) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const statuses = [
    { value: 'all', label: 'Tất cả' },
    { value: 'pending', label: 'Chờ xác nhận' },
    { value: 'preparing', label: 'Đang nấu' },
    { value: 'ready', label: 'Sẵn sàng' },
    { value: 'completed', label: 'Hoàn tất' },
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
    <Container title="Lịch sử đơn hàng" withBorder={false}>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6 px-4">
          <StatCard
            title="Doanh thu"
            value={formatPrice(stats.income)}
            icon="payments"
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <StatCard
            title="Chờ xác nhận"
            value={stats.pending}
            icon="schedule"
            bgColor="bg-orange-100"
            iconColor="text-orange-600"
          />
          <StatCard
            title="Hoàn tất"
            value={stats.completed}
            icon="check_circle"
            bgColor="bg-emerald-100"
            iconColor="text-emerald-600"
          />
          <StatCard
            title="Sẵn sàng"
            value={stats.ready}
            icon="local_shipping"
            bgColor="bg-blue-100"
            iconColor="text-blue-600"
          />
          <StatCard
            title="Đang nấu"
            value={stats.preparing}
            icon="skillet"
            bgColor="bg-purple-100"
            iconColor="text-purple-600"
          />
          <StatCard
            title="Đã hủy"
            value={stats.cancelled}
            icon="cancel"
            bgColor="bg-red-100"
            iconColor="text-red-600"
          />
        </div>
        {/* Orders Table Section */}
        <div className="rounded-xl bg-white shadow-sm dark:bg-gray-800">
          {/* Table Header with Filters */}
          <div className="flex flex-col gap-4 border-b border-gray-200 p-4 dark:border-gray-700 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Bảng đơn hàng</h2>
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Tìm kiếm đơn hàng..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-64 rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              {/* Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="h-10 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm focus:border-primary focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {statuses.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-left">
                    <button
                      onClick={() => handleSort('id')}
                      className="flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      Mã đơn
                      <span className="material-symbols-outlined text-sm">unfold_more</span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Khách hàng
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button
                      onClick={() => handleSort('status')}
                      className="flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      Trạng thái
                      <span className="material-symbols-outlined text-sm">unfold_more</span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button
                      onClick={() => handleSort('createdAt')}
                      className="flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      Ngày
                      <span className="material-symbols-outlined text-sm">unfold_more</span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button
                      onClick={() => handleSort('totalAmount')}
                      className="flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      Số tiền
                      <span className="material-symbols-outlined text-sm">unfold_more</span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Bàn
                    </span>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Xem chi tiết
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <span className="material-symbols-outlined mb-4 text-6xl text-gray-300">
                          receipt_long
                        </span>
                        <p className="text-lg font-medium text-gray-500">
                          Không tìm thấy đơn hàng nào
                        </p>
                        <p className="text-sm text-gray-400">
                          Thử thay đổi bộ lọc hoặc tìm kiếm khác
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredOrders
                    .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                    .map((order) => {
                      const { date, time } = formatDate(order.createdAt);

                      return (
                        <>
                          <tr
                            key={order.id}
                            className="border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50"
                          >
                            <td className="px-4 py-4">
                              <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                                ORD-{order.orderNumber}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <UserAvatar name={order.customerName} />
                                <span className="font-medium text-gray-900 dark:text-white">
                                  {order.customerName}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <StatusBadge status={order.status} />
                            </td>
                            <td className="px-4 py-4">
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {date}
                                </p>
                                <p className="text-xs text-gray-500">{time}</p>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="font-semibold text-gray-900 dark:text-white">
                                {formatPrice(order.totalAmount)}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {order.tableName}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {/* View Details */}
                                <button
                                  onClick={() => handleViewDetail(order)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-primary bg-transparent px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-white dark:border-primary dark:bg-transparent dark:text-primary dark:hover:bg-primary dark:hover:text-white"
                                >
                                  Chi tiết
                                </button>

                                {/* Quick Status Update based on current status */}
                                {order.status === 'pending' && (
                                  <button
                                    className="inline-flex items-center gap-1 rounded-lg bg-green-50 px-2.5 py-1.5 text-xs font-medium text-green-600 transition-colors hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50"
                                    title="Xác nhận đơn"
                                  >
                                    <span className="material-symbols-outlined text-sm">
                                      check_circle
                                    </span>
                                    Xác nhận
                                  </button>
                                )}
                                {order.status === 'preparing' && (
                                  <button
                                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-50 px-2.5 py-1.5 text-xs font-medium text-cyan-600 transition-colors hover:bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-400 dark:hover:bg-cyan-900/50"
                                    title="Sẵn sàng phục vụ"
                                  >
                                    <span className="material-symbols-outlined text-sm">
                                      room_service
                                    </span>
                                    Sẵn sàng
                                  </button>
                                )}
                                {order.status === 'ready' && (
                                  <button
                                    className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-600 transition-colors hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400 dark:hover:bg-teal-900/50"
                                    title="Đã phục vụ"
                                  >
                                    <span className="material-symbols-outlined text-sm">check</span>
                                    Đã phục vụ
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        </>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col gap-4 border-t border-gray-200 px-4 py-3 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Hiển thị{' '}
              <span className="font-medium">
                {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filteredOrders.length)}
              </span>{' '}
              -{' '}
              <span className="font-medium">
                {Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length)}
              </span>{' '}
              / <span className="font-medium">{filteredOrders.length}</span> đơn hàng
            </p>
            {/* Pagination Controls */}
            {(() => {
              const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
              if (totalPages <= 1) return null;
              return (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                  >
                    <span className="material-symbols-outlined text-lg">first_page</span>
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                  >
                    <span className="material-symbols-outlined text-lg">chevron_left</span>
                  </button>
                  <span className="px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Trang {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                  >
                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                  >
                    <span className="material-symbols-outlined text-lg">last_page</span>
                  </button>
                </div>
              );
            })()}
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
