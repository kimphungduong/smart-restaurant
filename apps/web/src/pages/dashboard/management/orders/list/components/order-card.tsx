

// Dummy type for Order, replace with actual type later
export interface Order {
  id: string;
  tableId: string;
  tableName: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  totalAmount: number;
  itemsCount: number;
  createdAt: string;
  // Extended details
  subtotal: number;
  tax: number;
  discount: number;
  items: {
    id: string;
    name: string;
    quantity: number;
    price: number;
    note?: string;
    modifiers?: string[];
  }[];
}

interface OrderCardProps {
  order: Order;
  onViewDetail?: (order: Order) => void;
}

export function OrderCard({ order, onViewDetail }: OrderCardProps) {

  const statusConfig: Record<string, { label: string; bgClass: string; textClass: string; dotClass: string }> = {
    pending: {
      label: 'Chờ xác nhận',
      bgClass: 'bg-yellow-100 dark:bg-yellow-900/20',
      textClass: 'text-yellow-700 dark:text-yellow-400',
      dotClass: 'bg-yellow-500',
    },
    accepted: {
      label: 'Đã nhận',
      bgClass: 'bg-indigo-100 dark:bg-indigo-900/20',
      textClass: 'text-indigo-700 dark:text-indigo-400',
      dotClass: 'bg-indigo-500',
    },
    preparing: {
      label: 'Đang nấu',
      bgClass: 'bg-orange-100 dark:bg-orange-900/20',
      textClass: 'text-orange-700 dark:text-orange-400',
      dotClass: 'bg-orange-500',
    },
    ready: {
      label: 'Sẵn sàng',
      bgClass: 'bg-blue-100 dark:bg-blue-900/20',
      textClass: 'text-blue-700 dark:text-blue-400',
      dotClass: 'bg-blue-500',
    },
    served: {
      label: 'Đã phục vụ',
      bgClass: 'bg-green-100 dark:bg-green-900/20',
      textClass: 'text-green-700 dark:text-green-400',
      dotClass: 'bg-green-500',
    },
    completed: {
      label: 'Đã thanh toán',
      bgClass: 'bg-gray-100 dark:bg-gray-800',
      textClass: 'text-gray-700 dark:text-gray-400',
      dotClass: 'bg-gray-500',
    },
    cancelled: {
      label: 'Đã hủy',
      bgClass: 'bg-red-100 dark:bg-red-900/20',
      textClass: 'text-red-700 dark:text-red-400',
      dotClass: 'bg-red-500',
    },
  };

  const currentStatus = statusConfig[order.status] || statusConfig.pending;

  // Calculate time elapsed (mock)
  const timeElapsed = '15 phút trước'; // In real app, calculate from order.createdAt

  return (
    <div
      className="group relative flex flex-col justify-between gap-3 rounded-2xl p-4 shadow-sm border transition-all cursor-pointer h-full bg-white dark:bg-[#1a1613] border-transparent hover:border-primary/50 hover:shadow-md"
    >
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-text-main dark:text-white">{order.tableName}</h3>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${currentStatus.bgClass} ${currentStatus.textClass}`}
          >
            <span className={`size-2 rounded-full ${currentStatus.dotClass}`}></span>
            {currentStatus.label}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span>Mã đơn: #{order.id.slice(0, 8)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span className="material-symbols-outlined text-[18px]">restaurant_menu</span>
            <span>{order.itemsCount} món</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-text-secondary">
             <span className="material-symbols-outlined text-[18px]">schedule</span>
             <span>{timeElapsed}</span>
          </div>
        </div>
      </div>
      <div className="pt-3 border-t mt-1 border-[#f5f2f0] dark:border-[#332d29]">
        <div className="flex items-center justify-between">
           <span className="text-sm font-medium text-text-secondary">Tổng tiền:</span>
           <span className="text-lg font-bold text-primary">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.totalAmount)}
           </span>
        </div>
      </div>

      {/* Hover Actions */}
      <div className="absolute inset-0 z-10 flex items-center justify-center gap-3 rounded-2xl bg-white/30 dark:bg-[#1a1613]/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200">
        <button
          onClick={() => onViewDetail?.(order)}
          title="Xem chi tiết"
          className="flex items-center justify-center size-10 rounded-xl bg-primary text-white shadow-sm hover:bg-[#d85e0b] transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">visibility</span>
        </button>
      </div>
    </div>
  );
}
