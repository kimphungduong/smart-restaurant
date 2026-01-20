import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { FaArrowTrendUp, FaCartShopping, FaChartBar, FaMoneyBillWave } from 'react-icons/fa6';
import { RevenueData, SummaryStats, TimeRange } from '@/api/reports.api';
import { MetricCard } from '@/components/metric-card';

interface RevenueSummaryCardsProps {
  summary: SummaryStats;
  dateRange?: DateRange;
  timeRange: TimeRange;
  data: RevenueData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value);
};

export function RevenueSummaryCards({
  summary,
  dateRange,
  timeRange,
  data,
}: RevenueSummaryCardsProps) {
  const avgRevenue = data.length > 0 ? summary.totalRevenue / data.length : 0;

  const cardData = [
    {
      title: 'Tổng doanh thu',
      value: formatCurrency(summary.totalRevenue),
      subtitle: `${dateRange?.from ? format(dateRange.from, 'dd/MM/yyyy') : ''} - ${
        dateRange?.to ? format(dateRange.to, 'dd/MM/yyyy') : ''
      }`,
      icon: FaMoneyBillWave,
      iconColor: ' text-orange-400  ',
    },
    {
      title: 'Tổng đơn hàng',
      value: summary.totalOrders.toLocaleString(),
      subtitle: `Trung bình ${
        data.length > 0 ? Math.round(summary.totalOrders / data.length) : 0
      } đơn/${timeRange === 'daily' ? 'ngày' : timeRange === 'weekly' ? 'tuần' : 'tháng'}`,
      icon: FaCartShopping,
      iconColor: 'text-blue-400',
    },
    {
      title: 'Giá trị đơn TB',
      value: formatCurrency(summary.averageOrderValue),
      subtitle: 'Mỗi đơn hàng',
      icon: FaArrowTrendUp,
      iconColor: 'text-green-400 ',
    },
    {
      title: 'Doanh thu TB',
      value: formatCurrency(avgRevenue),
      subtitle: `Theo ${timeRange === 'daily' ? 'ngày' : timeRange === 'weekly' ? 'tuần' : 'tháng'}`,
      icon: FaChartBar,
      iconColor: 'text-purple-400',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cardData.map((card, index) => (
        <MetricCard.Root key={index} className="flex">
          <div className="flex flex-1 justify-between items-center gap-4">
            <div className="flex flex-col justify-between">
              <MetricCard.TextMuted>{card.title}</MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="mb-4">{card.value}</MetricCard.TextEmphasis>
              <MetricCard.TextMuted className="text-xs">{card.subtitle}</MetricCard.TextMuted>
            </div>
            <MetricCard.Icon className={card.iconColor}>
              <card.icon className="h-8 w-8" />
            </MetricCard.Icon>
          </div>
        </MetricCard.Root>
      ))}
    </div>
  );
}
