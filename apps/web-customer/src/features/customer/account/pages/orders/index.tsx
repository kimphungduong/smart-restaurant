import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { client } from '@/api/axios';
import { useAuth } from '@/hooks';
import { useTableSession } from '@/providers/table-session-context';
import { useCart } from '@/providers/cart-context';
import { paths } from '@/features/customer';

interface OrderItem {
  id: string;
  menuItemId: string;
  quantity: number;
  price: number;
  status: 'queued' | 'cooking' | 'ready' | 'served';
  notes?: string;
  menuItem?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
  };
}

interface Order {
  id: string;
  orderNumber?: string;
  tableId: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  totalAmount: number;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

const ORDER_STATUS_MAP: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
  pending: { label: 'Chờ xác nhận', color: 'text-yellow-600', bgColor: 'bg-yellow-100 border-yellow-200', icon: 'schedule' },
  accepted: { label: 'Đã nhận', color: 'text-blue-600', bgColor: 'bg-blue-100 border-blue-200', icon: 'check_circle' },
  preparing: { label: 'Đang nấu', color: 'text-orange-600', bgColor: 'bg-orange-100 border-orange-200', icon: 'skillet' },
  ready: { label: 'Sẵn sàng', color: 'text-green-600', bgColor: 'bg-green-100 border-green-200', icon: 'done_all' },
  served: { label: 'Đã phục vụ', color: 'text-teal-600', bgColor: 'bg-teal-100 border-teal-200', icon: 'restaurant' },
  completed: { label: 'Hoàn tất', color: 'text-green-700', bgColor: 'bg-green-100 border-green-200', icon: 'task_alt' },
  cancelled: { label: 'Đã hủy', color: 'text-gray-600', bgColor: 'bg-gray-100 border-gray-200', icon: 'cancel' },
};

const ITEM_STATUS_MAP: Record<string, { label: string; color: string; bgColor: string }> = {
  queued: { label: 'Chờ', color: 'text-gray-600', bgColor: 'bg-gray-100' },
  cooking: { label: 'Đang nấu', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  ready: { label: 'Sẵn sàng', color: 'text-green-600', bgColor: 'bg-green-100' },
  served: { label: 'Đã phục vụ', color: 'text-teal-600', bgColor: 'bg-teal-100' },
};

export default function CustomerOrdersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { session } = useTableSession();
  const { totalItems } = useCart();
  const tableNumber = session?.tableNumber;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await client.get('customer/orders');
        setOrders(response.data?.data || []);
      } catch (err: unknown) {
        console.error('Failed to fetch orders:', err);
        setError('Không thể tải đơn hàng');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')} • Hôm nay`;
    }
    return date.toLocaleDateString('vi-VN');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
  };

  const isActiveOrder = (status: string) => {
    return ['pending', 'accepted', 'preparing', 'ready'].includes(status);
  };

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId(prev => prev === orderId ? null : orderId);
  };

  const activeOrders = orders.filter((o) => isActiveOrder(o.status));
  const pastOrders = orders.filter((o) => !isActiveOrder(o.status));

  return (
    <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-[#2c2019]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-primary-orange hover:text-white dark:bg-white/10 dark:text-white"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div>
              <h2 className="text-lg font-bold leading-none text-gray-900 dark:text-white">
                Đơn hàng của tôi
              </h2>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {tableNumber ? `Bàn số ${tableNumber}` : 'Theo dõi đơn hàng'}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              onClick={() => navigate(paths.order.cart)}
              className="relative flex size-10 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30"
            >
              <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl p-4 pb-24 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="size-10 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
            <p className="mt-4 text-sm text-gray-500">Đang tải...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="material-symbols-outlined text-5xl text-red-400">error</span>
            <p className="mt-4 text-gray-500">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 flex size-24 items-center justify-center rounded-full bg-orange-100 dark:bg-white/5">
              <span className="material-symbols-outlined text-5xl text-primary-orange/50">receipt_long</span>
            </div>
            <h3 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
              Bạn chưa có đơn hàng nào
            </h3>
            <p className="mb-6 max-w-xs text-sm text-gray-500 dark:text-gray-400">
              Hãy khám phá thực đơn và đặt món ngay!
            </p>
            <button
              onClick={() => navigate(paths.menu)}
              className="flex items-center gap-2 rounded-xl bg-primary-orange px-6 py-3 font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-600"
            >
              <span className="material-symbols-outlined">restaurant_menu</span>
              Xem thực đơn
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active Orders */}
            {activeOrders.length > 0 && (
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-gray-500">
                  <span className="material-symbols-outlined text-lg text-primary-orange">pending</span>
                  Đơn hàng đang xử lý ({activeOrders.length})
                </h3>
                <div className="space-y-4">
                  {activeOrders.map((order) => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      formatDate={formatDate} 
                      formatPrice={formatPrice}
                      isExpanded={true}
                      onToggle={() => {}}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Past Orders */}
            {pastOrders.length > 0 && (
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-gray-500">
                  <span className="material-symbols-outlined text-lg">history</span>
                  Lịch sử đơn hàng ({pastOrders.length})
                </h3>
                <div className="space-y-4">
                  {pastOrders.map((order) => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      formatDate={formatDate} 
                      formatPrice={formatPrice}
                      isExpanded={expandedOrderId === order.id}
                      onToggle={() => toggleExpand(order.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function OrderCard({
  order,
  formatDate,
  formatPrice,
  isExpanded,
  onToggle,
}: {
  order: Order;
  formatDate: (d: string) => string;
  formatPrice: (p: number) => string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const statusInfo = ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.pending;
  const isActive = ['pending', 'accepted', 'preparing', 'ready'].includes(order.status);
  const isPastOrder = !isActive;

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition-all dark:bg-gray-800 ${
        isActive ? 'border-primary-orange/20' : 'border-gray-100 dark:border-gray-700'
      } ${order.status === 'cancelled' ? 'opacity-60' : ''}`}
    >
      {/* Header - Not clickable anymore */}
      <div className="flex items-start justify-between p-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-12 items-center justify-center rounded-xl ${
              isActive ? 'bg-orange-50 text-primary-orange' : 'bg-gray-100 text-gray-500'
            } dark:bg-white/10`}
          >
            <span className="material-symbols-outlined text-2xl">{statusInfo.icon}</span>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white">
              Đơn hàng #{order.orderNumber || order.id.slice(-4).toUpperCase()}
            </h4>
            <p className="flex items-center gap-1 text-xs text-gray-500">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <span className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide ${statusInfo.bgColor} ${statusInfo.color}`}>
          {statusInfo.label}
        </span>
      </div>

      {/* Items - Always show for active, expandable for past */}
      {isExpanded && (
        <div className="border-t border-dashed border-gray-200 px-5 pb-5 dark:border-gray-700">
          <ul className="mt-4 space-y-3">
            {order.items.map((item) => {
              const itemStatus = ITEM_STATUS_MAP[item.status] || ITEM_STATUS_MAP.queued;
              return (
                <li key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {item.menuItem?.imageUrl && (
                      <img 
                        src={item.menuItem.imageUrl} 
                        alt={item.menuItem?.name}
                        className="size-10 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-md bg-orange-50 text-xs font-bold text-primary-orange dark:bg-orange-500/10">
                          {item.quantity}x
                        </span>
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                          {item.menuItem?.name || 'Món ăn'}
                        </span>
                      </div>
                      {item.notes && (
                        <p className="mt-0.5 text-xs text-gray-400 italic">"{item.notes}"</p>
                      )}
                    </div>
                    {isActive && (
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${itemStatus.bgColor} ${itemStatus.color}`}>
                        {itemStatus.label}
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Total */}
          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-700">
            <span className="text-sm font-semibold text-gray-500">Tổng thanh toán</span>
            <span className={`text-xl font-bold ${order.status === 'cancelled' ? 'text-gray-400 line-through' : 'text-primary-orange'}`}>
              {formatPrice(order.totalAmount)}
            </span>
          </div>
        </div>
      )}

      {/* Compact Footer - Only show when collapsed */}
      {!isExpanded && isPastOrder && (
        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 dark:border-gray-700">
          <button 
            onClick={onToggle}
            className="flex items-center gap-2 text-sm text-primary-orange hover:text-orange-600 font-medium transition-colors"
          >
            <span className="material-symbols-outlined text-base">visibility</span>
            Xem chi tiết {order.items.length} món
          </button>
          <span className={`text-lg font-bold ${order.status === 'cancelled' ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
            {formatPrice(order.totalAmount)}
          </span>
        </div>
      )}

      {/* Collapse button when expanded */}
      {isExpanded && isPastOrder && (
        <div className="border-t border-gray-100 px-5 py-3 dark:border-gray-700">
          <button 
            onClick={onToggle}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <span className="material-symbols-outlined text-base">expand_less</span>
            Thu gọn
          </button>
        </div>
      )}
    </div>
  );
}
