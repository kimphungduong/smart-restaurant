import { MetricCard } from '@/components/metric-card';

interface TodayStats {
  revenue: number;
  orders: number;
  completedOrders: number;
  averageOrderValue: number;
}

interface MetricCardsProps {
  todayStats: TodayStats;
}

export function MetricCards({ todayStats }: MetricCardsProps) {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-8">
      <MetricCard.Root className="border shadow-sm">
        <div className="flex items-center gap-3">
          <MetricCard.Icon>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-emerald-600"
            >
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </MetricCard.Icon>
          <div className="flex-1">
            <MetricCard.TextMuted className="text-sm">Doanh thu</MetricCard.TextMuted>
            <MetricCard.TextEmphasis className="text-lg">
              {new Intl.NumberFormat('vi-VN', {
                notation: 'compact',
                compactDisplay: 'short',
              }).format(todayStats.revenue)}
            </MetricCard.TextEmphasis>
            <MetricCard.TextMuted className="text-xs">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
              }).format(todayStats.revenue)}
            </MetricCard.TextMuted>
          </div>
          <div className="rounded-full bg-muted px-2 py-1 text-xs font-medium">Hôm nay</div>
        </div>
      </MetricCard.Root>

      <MetricCard.Root className="border shadow-sm">
        <div className="flex items-center gap-3">
          <MetricCard.Icon>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-blue-600"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </MetricCard.Icon>
          <div className="flex-1">
            <MetricCard.TextMuted className="text-sm">Đơn hàng</MetricCard.TextMuted>
            <MetricCard.TextEmphasis className="text-lg">
              {todayStats.orders}
            </MetricCard.TextEmphasis>
            <MetricCard.TextMuted className="text-xs">
              {todayStats.completedOrders} đơn hoàn thành
            </MetricCard.TextMuted>
          </div>
          <div className="rounded-full bg-muted px-2 py-1 text-xs font-medium">Hôm nay</div>
        </div>
      </MetricCard.Root>

      <MetricCard.Root className="border shadow-sm">
        <div className="flex items-center gap-3">
          <MetricCard.Icon>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-orange-600"
            >
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
              <line x1="1" y1="10" x2="23" y2="10"></line>
            </svg>
          </MetricCard.Icon>
          <div className="flex-1">
            <MetricCard.TextMuted className="text-sm">Giá trị/đơn</MetricCard.TextMuted>
            <MetricCard.TextEmphasis className="text-lg">
              {new Intl.NumberFormat('vi-VN', {
                notation: 'compact',
                compactDisplay: 'short',
              }).format(todayStats.averageOrderValue)}
            </MetricCard.TextEmphasis>
            <MetricCard.TextMuted className="text-xs">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
              }).format(todayStats.averageOrderValue)}
            </MetricCard.TextMuted>
          </div>
          <div className="rounded-full bg-muted px-2 py-1 text-xs font-medium">Trung bình</div>
        </div>
      </MetricCard.Root>

      <MetricCard.Root className="border shadow-sm">
        <div className="flex items-center gap-3">
          <MetricCard.Icon>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-purple-600"
            >
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
          </MetricCard.Icon>
          <div className="flex-1">
            <MetricCard.TextMuted className="text-sm">Hoàn thành</MetricCard.TextMuted>
            <MetricCard.TextEmphasis className="text-lg">
              {todayStats.completedOrders}
            </MetricCard.TextEmphasis>
            <MetricCard.TextMuted className="text-xs">
              {todayStats.orders > 0
                ? `${((todayStats.completedOrders / todayStats.orders) * 100).toFixed(1)}%`
                : '0%'}{' '}
              tỷ lệ hoàn thành
            </MetricCard.TextMuted>
          </div>
          <div className="rounded-full bg-muted px-2 py-1 text-xs font-medium">Hôm nay</div>
        </div>
      </MetricCard.Root>
    </div>
  );
}
