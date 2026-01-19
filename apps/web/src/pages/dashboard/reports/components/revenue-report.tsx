import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { BarChart3, DollarSign, ShoppingCart, TrendingUp } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getRevenueReport, RevenueData, SummaryStats, TimeRange } from '@/api/reports.api';
import { MetricCard } from '@/components/metric-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface RevenueReportProps {
  dateRange?: DateRange;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value);
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-md">
        <p className="text-sm font-medium">{payload[0].payload.date}</p>
        <p className="text-sm text-primary font-semibold">
          Doanh thu: {formatCurrency(payload[0].value)}
        </p>
        <p className="text-sm text-muted-foreground">Đơn hàng: {payload[1]?.value || 0}</p>
      </div>
    );
  }
  return null;
};

export function RevenueReport({ dateRange }: RevenueReportProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('daily');
  const [chartType, setChartType] = useState<'area' | 'bar' | 'line'>('area');
  const [data, setData] = useState<RevenueData[]>([]);
  const [summary, setSummary] = useState<SummaryStats>({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    totalItems: 0,
  });
  const [loading, setLoading] = useState(false);

  // Fetch data when dateRange or timeRange changes
  useEffect(() => {
    if (!dateRange?.from || !dateRange?.to) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getRevenueReport(
          format(dateRange.from!, 'yyyy-MM-dd'),
          format(dateRange.to!, 'yyyy-MM-dd'),
          timeRange
        );
        setData(result.data);
        setSummary(
          result.summary ?? {
            totalRevenue: 0,
            totalOrders: 0,
            averageOrderValue: 0,
            totalItems: 0,
          }
        );
      } catch (error) {
        console.error('Error fetching revenue report:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange, timeRange]);

  const avgRevenue = data.length > 0 ? summary.totalRevenue / data.length : 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard.Root>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <MetricCard.TextMuted>Tổng doanh thu</MetricCard.TextMuted>
              <MetricCard.TextEmphasis>
                {formatCurrency(summary.totalRevenue)}
              </MetricCard.TextEmphasis>
              <MetricCard.TextMuted className="text-xs">
                {dateRange?.from && format(dateRange.from, 'dd/MM/yyyy')} -{' '}
                {dateRange?.to && format(dateRange.to, 'dd/MM/yyyy')}
              </MetricCard.TextMuted>
            </div>
            <MetricCard.Icon className="bg-orange-100 text-orange-600 dark:bg-orange-900/20">
              <DollarSign className="h-5 w-5" />
            </MetricCard.Icon>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <MetricCard.TextMuted>Tổng đơn hàng</MetricCard.TextMuted>
              <MetricCard.TextEmphasis>
                {summary.totalOrders.toLocaleString()}
              </MetricCard.TextEmphasis>
              <MetricCard.TextMuted className="text-xs">
                Trung bình {data.length > 0 ? Math.round(summary.totalOrders / data.length) : 0}{' '}
                đơn/{timeRange === 'daily' ? 'ngày' : timeRange === 'weekly' ? 'tuần' : 'tháng'}
              </MetricCard.TextMuted>
            </div>
            <MetricCard.Icon className="bg-blue-100 text-blue-600 dark:bg-blue-900/20">
              <ShoppingCart className="h-5 w-5" />
            </MetricCard.Icon>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <MetricCard.TextMuted>Giá trị đơn TB</MetricCard.TextMuted>
              <MetricCard.TextEmphasis>
                {formatCurrency(summary.averageOrderValue)}
              </MetricCard.TextEmphasis>
              <MetricCard.TextMuted className="text-xs">Mỗi đơn hàng</MetricCard.TextMuted>
            </div>
            <MetricCard.Icon className="bg-green-100 text-green-600 dark:bg-green-900/20">
              <TrendingUp className="h-5 w-5" />
            </MetricCard.Icon>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <MetricCard.TextMuted>Doanh thu TB</MetricCard.TextMuted>
              <MetricCard.TextEmphasis>{formatCurrency(avgRevenue)}</MetricCard.TextEmphasis>
              <MetricCard.TextMuted className="text-xs">
                Theo {timeRange === 'daily' ? 'ngày' : timeRange === 'weekly' ? 'tuần' : 'tháng'}
              </MetricCard.TextMuted>
            </div>
            <MetricCard.Icon className="bg-purple-100 text-purple-600 dark:bg-purple-900/20">
              <BarChart3 className="h-5 w-5" />
            </MetricCard.Icon>
          </div>
        </MetricCard.Root>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Biểu đồ doanh thu</CardTitle>
              <CardDescription className="mt-1">
                Theo dõi doanh thu và số lượng đơn hàng theo thời gian{loading && ' - Đang tải...'}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {/* Time Range Selector */}
              <div className="inline-flex rounded-lg bg-muted p-1">
                <button
                  onClick={() => setTimeRange('daily')}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    timeRange === 'daily'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Ngày
                </button>
                <button
                  onClick={() => setTimeRange('weekly')}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    timeRange === 'weekly'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Tuần
                </button>
                <button
                  onClick={() => setTimeRange('monthly')}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    timeRange === 'monthly'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Tháng
                </button>
              </div>

              {/* Chart Type Selector */}
              <div className="inline-flex rounded-lg bg-muted p-1">
                <button
                  onClick={() => setChartType('area')}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    chartType === 'area'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span className="material-symbols-outlined text-base">show_chart</span>
                </button>
                <button
                  onClick={() => setChartType('bar')}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    chartType === 'bar'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span className="material-symbols-outlined text-base">bar_chart</span>
                </button>
                <button
                  onClick={() => setChartType('line')}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    chartType === 'line'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span className="material-symbols-outlined text-base">trending_up</span>
                </button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-100">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f97316"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    name="Doanh thu (VNĐ)"
                  />
                </AreaChart>
              ) : chartType === 'bar' ? (
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    fill="#f97316"
                    name="Doanh thu (VNĐ)"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              ) : (
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f97316"
                    strokeWidth={3}
                    name="Doanh thu (VNĐ)"
                    dot={{ fill: '#f97316', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
