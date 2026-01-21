import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { client } from '@/api/axios';
import { useAuth } from '@/hooks';
import { useCart } from '@/providers/cart-context';
import { useTableSession } from '@/providers/table-session-context';
import { paths } from '@/routes';

// --- Interfaces ---
interface OrderItem {
  id: string;
  menuItem?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
  };
  quantity: number;
  price: number;
  notes?: string;
}

interface Bill {
  paymentMethod: 'cash' | 'card' | 'e-wallet' | null;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paidAt: string | null;
}

interface Order {
  id: string;
  orderNumber?: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
  table?: {
    tableNumber: string;
  };
  bill?: Bill | null;
  hasReviewed?: boolean;
}

// --- Status Config ---
const ORDER_STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bgColor: string; icon: string }
> = {
  pending: {
    label: 'Chờ xác nhận',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50 border-yellow-200',
    icon: 'schedule',
  },
  accepted: {
    label: 'Đã nhận',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 border-blue-200',
    icon: 'check_circle',
  },
  preparing: {
    label: 'Đang nấu',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 border-orange-200',
    icon: 'skillet',
  },
  ready: {
    label: 'Sẵn sàng',
    color: 'text-green-600',
    bgColor: 'bg-green-50 border-green-200',
    icon: 'done_all',
  },
  served: {
    label: 'Đã phục vụ',
    color: 'text-teal-600',
    bgColor: 'bg-teal-50 border-teal-200',
    icon: 'restaurant',
  },
  completed: {
    label: 'Hoàn tất',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50 border-emerald-200',
    icon: 'task_alt',
  },
  cancelled: {
    label: 'Đã hủy',
    color: 'text-gray-500',
    bgColor: 'bg-gray-100 border-gray-200',
    icon: 'cancel',
  },
};

// --- Payment Method Config ---
const PAYMENT_METHOD_CONFIG: Record<
  string,
  { label: string; icon: string; color: string; bgColor: string }
> = {
  cash: { label: 'Tiền mặt', icon: 'payments', color: 'text-green-600', bgColor: 'bg-green-50' },
  card: {
    label: 'Thẻ ngân hàng',
    icon: 'credit_card',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  'e-wallet': {
    label: 'Ví điện tử',
    icon: 'account_balance_wallet',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
};

// --- Helper Functions ---
const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN').format(price) + 'đ';

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Hôm nay';
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// --- Main Component ---
export default function CustomerOrdersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  useTableSession(); // Keep context alive
  const { totalItems } = useCart();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [viewingReviewOrder, setViewingReviewOrder] = useState<Order | null>(null);

  // Fetch orders from API
  const fetchOrders = async (showLoading = false) => {
    if (!user) {
      setLoading(false);
      setIsInitialLoad(false);
      return;
    }

    try {
      // Only show loading on initial load
      if (showLoading) setLoading(true);
      const response = await client.get('customer/orders');
      setOrders(response.data?.data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      if (isInitialLoad) setError('Không thể tải đơn hàng');
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  // Initial fetch and auto-refresh every 30 seconds (reduced frequency)
  useEffect(() => {
    fetchOrders(true); // Show loading only on initial load

    // Auto-refresh interval - increased to 30 seconds for better UX
    const intervalId = setInterval(() => {
      if (user) fetchOrders(false); // Silent refresh
    }, 30000);

    return () => clearInterval(intervalId);
  }, [user]);

  const filteredOrders = orders.filter(
    (order) => selectedStatus === 'all' || order.status === selectedStatus
  );

  const totalSpent = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  const statuses = [
    { value: 'all', label: 'Tất cả' },
    { value: 'pending', label: 'Chờ xác nhận' },
    { value: 'preparing', label: 'Đang nấu' },
    { value: 'ready', label: 'Sẵn sàng' },
    { value: 'completed', label: 'Hoàn tất' },
    { value: 'cancelled', label: 'Đã hủy' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1a1613] dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 px-4 py-3 backdrop-blur-lg dark:border-gray-800 dark:bg-[#2c2019]/95">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-primary-orange hover:text-white dark:bg-white/10 dark:text-white"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Đơn hàng của tôi</h1>
              <p className="text-xs text-gray-500">{orders.length} đơn hàng</p>
            </div>
          </div>
          <button
            onClick={() => navigate(paths.order.cart)}
            className="relative flex size-10 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30"
          >
            <span className="material-symbols-outlined text-xl">shopping_cart</span>
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl p-4 pb-24">
        {/* Loading State */}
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
        ) : (
          <>
            {/* Summary Card */}
            <div className="mb-6 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-5 text-white shadow-xl shadow-orange-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-100">Tổng chi tiêu</p>
                  <p className="text-3xl font-bold">{formatPrice(totalSpent)}</p>
                </div>
                <div className="flex size-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-3xl">receipt_long</span>
                </div>
              </div>
              <div className="mt-4 flex gap-6 border-t border-white/20 pt-4">
                <div>
                  <p className="text-2xl font-bold">
                    {orders.filter((o) => o.status === 'completed').length}
                  </p>
                  <p className="text-xs text-orange-100">Đơn hoàn tất</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {orders.filter((o) => o.status === 'cancelled').length}
                  </p>
                  <p className="text-xs text-orange-100">Đơn đã hủy</p>
                </div>
              </div>
            </div>

            {/* Status Filter Tabs */}
            <div className="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {statuses.map((status) => (
                <button
                  key={status.value}
                  onClick={() => setSelectedStatus(status.value)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    selectedStatus === status.value
                      ? 'bg-primary-orange text-white shadow-md shadow-orange-500/30'
                      : 'bg-white text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/20">
                  <span className="material-symbols-outlined text-4xl text-primary-orange/60">
                    receipt_long
                  </span>
                </div>
                <h3 className="mb-1 text-lg font-bold text-gray-800 dark:text-white">
                  Không có đơn hàng
                </h3>
                <p className="text-sm text-gray-500">Bạn chưa có đơn hàng nào.</p>
                <button
                  onClick={() => navigate(paths.menu)}
                  className="mt-6 flex items-center gap-2 rounded-xl bg-primary-orange px-6 py-3 font-bold text-white shadow-lg shadow-orange-500/25"
                >
                  <span className="material-symbols-outlined">restaurant_menu</span>
                  Xem thực đơn
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <OrderHistoryCard
                    key={order.id}
                    order={order}
                    isExpanded={expandedOrderId === order.id}
                    onToggle={() => toggleExpand(order.id)}
                    onReview={() => setReviewingOrder(order)}
                    onViewReview={() => setViewingReviewOrder(order)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Review Modal */}
      {reviewingOrder && (
        <ReviewModal
          order={reviewingOrder}
          onClose={() => setReviewingOrder(null)}
          onSuccess={() => {
            setReviewingOrder(null);
            fetchOrders(); // Refresh to update hasReviewed
          }}
        />
      )}

      {/* View Review Modal */}
      {viewingReviewOrder && (
        <ViewReviewModal order={viewingReviewOrder} onClose={() => setViewingReviewOrder(null)} />
      )}
    </div>
  );
}

// --- OrderHistoryCard Component ---
function OrderHistoryCard({
  order,
  isExpanded,
  onToggle,
  onReview,
  onViewReview,
}: {
  order: Order;
  isExpanded: boolean;
  onToggle: () => void;
  onReview?: () => void;
  onViewReview?: () => void;
}) {
  const statusInfo = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.pending;
  const isCancelled = order.status === 'cancelled';
  const isCompleted = order.status === 'completed';
  const canReview = isCompleted && !order.hasReviewed;
  const tableName = order.table ? `Bàn ${order.table.tableNumber}` : 'Mang về';
  const orderNumber = order.orderNumber || order.id.slice(-6).toUpperCase();

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all dark:bg-gray-800 ${statusInfo.bgColor}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-11 items-center justify-center rounded-xl ${isCancelled ? 'bg-gray-200 text-gray-500' : 'bg-orange-100 text-primary-orange'} dark:bg-orange-900/20`}
          >
            <span className="material-symbols-outlined text-xl">{statusInfo.icon}</span>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white">#{orderNumber}</h4>
            <p className="text-xs text-gray-500">
              {formatDate(order.createdAt)} • {tableName}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${statusInfo.bgColor} ${statusInfo.color}`}
        >
          {statusInfo.label}
        </span>
      </div>

      {/* Expandable Details */}
      {isExpanded && (
        <div className="border-t border-dashed border-gray-200 p-4 dark:border-gray-700">
          {/* Items */}
          <ul className="space-y-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                {item.menuItem?.imageUrl && (
                  <img
                    src={item.menuItem.imageUrl}
                    alt={item.menuItem?.name}
                    className="size-12 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded bg-orange-100 text-xs font-bold text-primary-orange">
                      {item.quantity}x
                    </span>
                    <span className="truncate font-medium text-gray-800 dark:text-gray-200">
                      {item.menuItem?.name || 'Món ăn'}
                    </span>
                  </div>
                  {item.notes && (
                    <p className="text-xs text-gray-400 italic mt-0.5">"{item.notes}"</p>
                  )}
                </div>
                <span
                  className={`font-semibold ${isCancelled ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}
                >
                  {formatPrice(Number(item.price) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {/* Payment Breakdown for Completed Orders */}
          {order.status === 'completed' && order.bill ? (
            <div className="mt-4 space-y-3 border-t border-gray-100 pt-4 dark:border-gray-700">
              {/* Bill Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Tạm tính</span>
                  <span>{formatPrice(Number(order.bill.subtotal))}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Thuế</span>
                  <span>{formatPrice(Number(order.bill.tax))}</span>
                </div>
                {Number(order.bill.discount) > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Giảm giá</span>
                    <span>-{formatPrice(Number(order.bill.discount))}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-600">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Tổng thanh toán
                </span>
                <span className="text-xl font-bold text-primary-orange">
                  {formatPrice(Number(order.bill.total))}
                </span>
              </div>

              {/* Payment Method Badge */}
              {order.bill.paymentMethod && (
                <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 p-3 dark:from-gray-700/50 dark:to-gray-700/30">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex size-8 items-center justify-center rounded-lg ${PAYMENT_METHOD_CONFIG[order.bill.paymentMethod]?.bgColor || 'bg-gray-100'}`}
                    >
                      <span
                        className={`material-symbols-outlined text-lg ${PAYMENT_METHOD_CONFIG[order.bill.paymentMethod]?.color || 'text-gray-500'}`}
                      >
                        {PAYMENT_METHOD_CONFIG[order.bill.paymentMethod]?.icon || 'payment'}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Thanh toán bằng</p>
                      <p
                        className={`font-semibold ${PAYMENT_METHOD_CONFIG[order.bill.paymentMethod]?.color || 'text-gray-700'}`}
                      >
                        {PAYMENT_METHOD_CONFIG[order.bill.paymentMethod]?.label || 'Không xác định'}
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-emerald-500">verified</span>
                </div>
              )}
            </div>
          ) : (
            /* Simple Total for non-completed orders */
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-700">
              <span className="text-sm font-medium text-gray-600">Tổng cộng</span>
              <span
                className={`text-xl font-bold ${isCancelled ? 'text-gray-400 line-through' : 'text-primary-orange'}`}
              >
                {formatPrice(Number(order.totalAmount))}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Footer Toggle */}
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between border-t border-gray-100 px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700/50"
      >
        <span className="flex items-center gap-2">
          <span className="material-symbols-outlined text-base">
            {isExpanded ? 'expand_less' : 'expand_more'}
          </span>
          {isExpanded ? 'Thu gọn' : `Xem chi tiết (${order.items.length} món)`}
        </span>
        {!isExpanded && (
          <span
            className={`font-bold ${isCancelled ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}
          >
            {formatPrice(Number(order.totalAmount))}
          </span>
        )}
      </button>

      {/* Review Button for Completed Orders */}
      {canReview && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onReview?.();
          }}
          className="flex w-full items-center justify-center gap-2 border-t border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-3 text-sm font-semibold text-primary-orange transition-all hover:from-amber-100 hover:to-orange-100 dark:border-gray-700 dark:from-amber-900/20 dark:to-orange-900/20"
        >
          <span className="material-symbols-outlined text-lg">star</span>
          Đánh giá đơn hàng
        </button>
      )}

      {/* Already Reviewed Badge - Clickable to view review */}
      {isCompleted && order.hasReviewed && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewReview?.();
          }}
          className="flex w-full items-center justify-center gap-2 border-t border-gray-100 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-3 text-sm font-semibold text-emerald-600 transition-all hover:from-emerald-100 hover:to-teal-100 dark:border-gray-700 dark:from-emerald-900/20 dark:to-teal-900/20"
        >
          <span className="material-symbols-outlined text-base text-emerald-500">verified</span>
          Xem đánh giá của bạn
        </button>
      )}
    </div>
  );
}

// --- ReviewModal Component ---
function ReviewModal({
  order,
  onClose,
  onSuccess,
}: {
  order: Order;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [ratings, setRatings] = useState<{ [itemId: string]: number }>({});
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize ratings with 0 stars (not rated yet)
  useEffect(() => {
    const initialRatings: { [itemId: string]: number } = {};
    order.items.forEach((item) => {
      if (item.menuItem?.id) {
        initialRatings[item.menuItem.id] = 0;
      }
    });
    setRatings(initialRatings);
  }, [order.items]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      const reviewItems = order.items
        .filter((item) => item.menuItem?.id && ratings[item.menuItem.id] > 0)
        .map((item) => ({
          menuItemId: item.menuItem!.id,
          rating: ratings[item.menuItem!.id],
          ...(comment ? { comment } : {}),
          images: [],
        }));

      // Validate: must have at least one rated item
      if (reviewItems.length === 0) {
        toast.error('Vui lòng đánh giá ít nhất 1 món ăn!');
        setIsSubmitting(false);
        return;
      }

      console.log('Submitting review:', { orderId: order.id, items: reviewItems });

      const response = await client.post('reviews/bulk', {
        orderId: order.id,
        items: reviewItems,
        tags: [],
      });

      console.log('Review response:', response.data);
      toast.success('Cảm ơn bạn đã đánh giá!');
      onSuccess();
    } catch (err: any) {
      console.error('Failed to submit review:', err);
      console.error('Error response:', err?.response?.data);
      const errorMessage =
        err?.response?.data?.message || 'Không thể gửi đánh giá. Vui lòng thử lại.';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const setRating = (itemId: string, rating: number) => {
    setRatings((prev) => ({ ...prev, [itemId]: rating }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-gradient-to-r from-amber-500 to-orange-500 p-4 dark:border-gray-700">
          <div>
            <h3 className="text-lg font-bold text-white">Đánh giá đơn hàng</h3>
            <p className="text-sm text-amber-100">
              #{order.orderNumber || order.id.slice(-6).toUpperCase()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="max-h-[50vh] overflow-y-auto p-4">
          <p className="mb-4 text-sm text-gray-500">Hãy đánh giá các món ăn bạn đã thưởng thức:</p>

          <div className="space-y-4">
            {order.items.map(
              (item) =>
                item.menuItem && (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <div className="mb-2 flex items-center gap-3">
                      {item.menuItem.imageUrl && (
                        <img
                          src={item.menuItem.imageUrl}
                          alt={item.menuItem.name}
                          className="size-12 rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {item.menuItem.name}
                        </p>
                        <p className="text-xs text-gray-500">x{item.quantity}</p>
                      </div>
                    </div>
                    {/* Star Rating */}
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRating(item.menuItem!.id, star)}
                          className="transition-transform hover:scale-110"
                        >
                          <span
                            className={`material-symbols-outlined text-2xl ${
                              star <= (ratings[item.menuItem!.id] || 0)
                                ? 'text-amber-400'
                                : 'text-gray-300'
                            }`}
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            star
                          </span>
                        </button>
                      ))}
                      <span className="ml-2 text-sm font-medium text-gray-600">
                        {ratings[item.menuItem!.id] || 0}/5
                      </span>
                    </div>
                  </div>
                )
            )}
          </div>

          {/* Comment */}
          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nhận xét (tùy chọn)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn..."
              rows={3}
              className="w-full resize-none rounded-xl border border-gray-300 p-3 text-sm focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t border-gray-200 p-4 dark:border-gray-700">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-300 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition-all hover:shadow-xl disabled:opacity-60"
          >
            {isSubmitting ? (
              <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <span className="material-symbols-outlined">send</span>
                Gửi đánh giá
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- ViewReviewModal Component ---
interface ReviewData {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  menuItem?: {
    id: string;
    name: string;
    imageUrl?: string;
  };
}

function ViewReviewModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const response = await client.get(`reviews/order/${order.id}`);
        // Handle different response structures
        const reviewData = response.data;
        if (Array.isArray(reviewData)) {
          setReviews(reviewData);
        } else if (reviewData?.data && Array.isArray(reviewData.data)) {
          setReviews(reviewData.data);
        } else if (reviewData?.reviews && Array.isArray(reviewData.reviews)) {
          setReviews(reviewData.reviews);
        } else {
          setReviews([]);
        }
        setError(null);
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
        setError('Không thể tải đánh giá');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [order.id]);

  const orderNumber = order.orderNumber || order.id.slice(-6).toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-gradient-to-r from-emerald-500 to-teal-500 p-4 dark:border-gray-700">
          <div>
            <h3 className="text-lg font-bold text-white">Đánh giá của bạn</h3>
            <p className="text-sm text-emerald-100">#{orderNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="size-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
              <p className="mt-3 text-sm text-gray-500">Đang tải đánh giá...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <span className="material-symbols-outlined text-4xl text-red-400">error</span>
              <p className="mt-2 text-gray-500">{error}</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <span className="material-symbols-outlined text-4xl text-gray-300">rate_review</span>
              <p className="mt-2 text-gray-500">Chưa có đánh giá nào</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                >
                  {/* Menu Item Info */}
                  <div className="mb-3 flex items-center gap-3">
                    {review.menuItem?.imageUrl && (
                      <img
                        src={review.menuItem.imageUrl}
                        alt={review.menuItem?.name}
                        className="size-14 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {review.menuItem?.name || 'Món ăn'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Star Rating Display */}
                  <div className="mb-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`material-symbols-outlined text-xl ${
                          star <= review.rating ? 'text-amber-400' : 'text-gray-300'
                        }`}
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                    ))}
                    <span className="ml-2 text-sm font-medium text-gray-600">
                      {review.rating}/5
                    </span>
                  </div>

                  {/* Comment */}
                  {review.comment && (
                    <div className="mt-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                      <p className="text-sm italic text-gray-600 dark:text-gray-300">
                        "{review.comment}"
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-xl"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
