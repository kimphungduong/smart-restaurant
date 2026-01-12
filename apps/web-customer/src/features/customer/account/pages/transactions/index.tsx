import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetMyTransactions, type Transaction, type PaymentStatus } from '@/api/transaction.api';

type FilterStatus = 'all' | PaymentStatus;

// Group transactions by month
function groupByMonth(transactions: Transaction[]) {
  const groups: Record<string, Transaction[]> = {};
  
  transactions.forEach(tx => {
    const date = new Date(tx.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(tx);
  });

  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}

function formatMonthYear(key: string) {
  const [year, month] = key.split('-');
  return `Tháng ${parseInt(month)}, ${year}`;
}

function formatDateTime(dateStr: string) {
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day} thg ${month}, ${hours}:${minutes}`;
}

function formatAmount(amount: number) {
  return amount.toLocaleString('vi-VN') + 'đ';
}

function getMethodDisplay(method: string, metadata?: Record<string, any> | null) {
  switch (method) {
    case 'CASH':
      return 'Tại quầy';
    case 'MOMO':
      return 'Ví MoMo';
    case 'BANK_TRANSFER':
      if (metadata?.cardLast4) {
        return `Visa •••• ${metadata.cardLast4}`;
      }
      return 'Thẻ ATM';
    default:
      return method;
  }
}

function getTransactionIcon(status: PaymentStatus, method: string) {
  if (status === 'FAILED' || status === 'CANCELLED') {
    return { icon: 'error_outline', bgClass: 'bg-red-50 dark:bg-red-900/20', textClass: 'text-red-500' };
  }
  if (method === 'CASH') {
    return { icon: 'payments', bgClass: 'bg-blue-50 dark:bg-blue-900/20', textClass: 'text-blue-500' };
  }
  return { icon: 'receipt_long', bgClass: 'bg-orange-50 dark:bg-orange-900/20', textClass: 'text-primary-orange' };
}

function getStatusBadge(status: PaymentStatus) {
  switch (status) {
    case 'SUCCESS':
      return { text: 'Thành công', bgClass: 'bg-green-100 dark:bg-green-900/30', textClass: 'text-green-700 dark:text-green-400' };
    case 'FAILED':
      return { text: 'Thất bại', bgClass: 'bg-red-100 dark:bg-red-900/30', textClass: 'text-red-600 dark:text-red-400' };
    case 'PENDING':
      return { text: 'Đang xử lý', bgClass: 'bg-yellow-100 dark:bg-yellow-900/30', textClass: 'text-yellow-700 dark:text-yellow-400' };
    case 'CANCELLED':
      return { text: 'Đã huỷ', bgClass: 'bg-gray-100 dark:bg-gray-900/30', textClass: 'text-gray-600 dark:text-gray-400' };
    case 'EXPIRED':
      return { text: 'Hết hạn', bgClass: 'bg-gray-100 dark:bg-gray-900/30', textClass: 'text-gray-600 dark:text-gray-400' };
    default:
      return { text: status, bgClass: 'bg-gray-100', textClass: 'text-gray-600' };
  }
}

export default function CustomerTransactionsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterStatus>('all');

  // Build query params
  const queryParams = useMemo(() => {
    const params: { status?: PaymentStatus; page: number; limit: number } = { page: 1, limit: 50 };
    if (filter !== 'all') {
      params.status = filter;
    }
    return params;
  }, [filter]);

  const { data, isLoading, error } = useGetMyTransactions({ query: queryParams });

  const groupedTransactions = useMemo(() => {
    // Response structure: { statusCode, message, data: { data: [...], meta: {...} } }
    if (!data?.data?.data) return [];
    return groupByMonth(data.data.data);
  }, [data]);

  const filters: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: 'Tất cả' },
    { key: 'SUCCESS', label: 'Thành công' },
    { key: 'FAILED', label: 'Thất bại' },
  ];

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#e6dfdb] bg-white/95 px-4 py-4 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/95 md:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 active:scale-95 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <h2 className="flex-1 truncate text-lg font-bold leading-tight text-[#181411] dark:text-white md:text-xl">
          Lịch sử giao dịch
        </h2>
      </header>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 pb-8 md:px-6 lg:px-8">
        {/* Filter Buttons */}
        <div className="sticky top-[65px] z-10 bg-background-light/95 pb-2 pt-4 backdrop-blur-sm dark:bg-background-dark/95">
          <div className="no-scrollbar flex items-center justify-center gap-2 overflow-x-auto pb-2 md:gap-3">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`whitespace-nowrap rounded-[12px] px-4 py-2 text-sm font-bold transition-all active:scale-95 md:px-5 md:py-2.5 md:text-base ${
                  filter === f.key
                    ? 'bg-primary-orange text-white shadow-md shadow-primary-orange/20'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-primary-orange/50 hover:text-primary-orange dark:border-white/10 dark:bg-white/5 dark:text-gray-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-orange border-t-transparent" />
              <span className="text-sm text-gray-500">Đang tải...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center text-red-500">
              <span className="material-symbols-outlined text-4xl md:text-5xl">error</span>
              <p className="mt-2 text-sm md:text-base">Không thể tải lịch sử giao dịch</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && groupedTransactions.length === 0 && (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center text-gray-500">
              <span className="material-symbols-outlined text-4xl md:text-5xl">receipt_long</span>
              <p className="mt-2 text-sm md:text-base">Chưa có giao dịch nào</p>
            </div>
          </div>
        )}

        {/* Transactions List */}
        {!isLoading && !error && groupedTransactions.length > 0 && (
          <div className="mt-2 space-y-3">
            {groupedTransactions.map(([monthKey, transactions]) => (
              <div key={monthKey}>
                {/* Month Header */}
                <div className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-[#8c725f] dark:text-gray-400 md:text-sm">
                  {formatMonthYear(monthKey)}
                </div>

                {/* Transaction Items - Grid on larger screens */}
                <div className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:grid-cols-3">
                  {transactions.map((tx) => {
                    const iconInfo = getTransactionIcon(tx.status, tx.method);
                    const statusBadge = getStatusBadge(tx.status);
                    const isFailed = tx.status === 'FAILED' || tx.status === 'CANCELLED';

                    return (
                      <div
                        key={tx.id}
                        className={`group cursor-pointer rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-white/5 dark:bg-white/5 ${
                          isFailed ? 'hover:border-red-200' : 'hover:border-primary-orange/40'
                        }`}
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] md:size-12 ${iconInfo.bgClass} ${iconInfo.textClass}`}>
                              <span className="material-symbols-outlined md:text-[28px]">{iconInfo.icon}</span>
                            </div>
                            <div className="min-w-0">
                              <div className="mb-0.5 truncate text-sm font-bold leading-snug text-[#181411] dark:text-white md:text-base">
                                {tx.description || 'Thanh toán đơn hàng'}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 md:text-sm">
                                {formatDateTime(tx.createdAt)}
                              </div>
                            </div>
                          </div>
                          <span className={`shrink-0 whitespace-nowrap rounded-[8px] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide md:text-xs ${statusBadge.bgClass} ${statusBadge.textClass}`}>
                            {statusBadge.text}
                          </span>
                        </div>
                        <div className="pl-[52px] md:pl-[60px]">
                          <div className="flex items-end justify-between border-t border-gray-100 pt-3 dark:border-white/10">
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 md:text-sm">
                              {tx.method !== 'CASH' && (
                                <span className="material-symbols-outlined text-[16px] md:text-[18px]">credit_card</span>
                              )}
                              {getMethodDisplay(tx.method, tx.metadata)}
                            </div>
                            <div className={`text-base font-bold transition-colors md:text-lg ${
                              isFailed 
                                ? 'text-gray-400 line-through decoration-red-500/50' 
                                : 'text-[#181411] dark:text-white group-hover:text-primary-orange'
                            }`}>
                              {isFailed ? '' : '-'}{formatAmount(tx.amount)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Message */}
        {!isLoading && !error && groupedTransactions.length > 0 && (
          <div className="mb-4 mt-8 text-center">
            <p className="mx-auto max-w-[300px] text-xs leading-relaxed text-gray-400 dark:text-gray-600 md:text-sm">
              Bạn đã xem hết lịch sử giao dịch trong 6 tháng gần nhất.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
