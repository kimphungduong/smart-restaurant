import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { BarChart3, Clock, ShoppingCart, TrendingUp } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnalyticsData, getAnalyticsData } from '@/api/reports.api';
import { MetricCard } from '@/components/metric-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AnalyticsDashboardProps {
  dateRange?: DateRange;
}

const formatCurrency = (value: number) => {
  return `${(value / 1000000).toFixed(1)}M`;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-md">
        <p className="text-sm font-medium">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function AnalyticsDashboard({ dateRange }: AnalyticsDashboardProps) {
  const [data, setData] = useState<AnalyticsData>({
    ordersPerDay: [],
    peakHours: [],
    popularItems: [],
    orderStatus: [],
  });
  const [loading, setLoading] = useState(false);

  // Fetch data when dateRange changes
  useEffect(() => {
    if (!dateRange?.from || !dateRange?.to) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getAnalyticsData(
          format(dateRange.from!, 'yyyy-MM-dd'),
          format(dateRange.to!, 'yyyy-MM-dd')
        );
        setData(result);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  const totalOrders = data.ordersPerDay.reduce((sum, item) => sum + item.count, 0);
  const avgOrdersPerDay =
    data.ordersPerDay.length > 0 ? Math.round(totalOrders / data.ordersPerDay.length) : 0;
  const maxOrdersDay =
    data.ordersPerDay.length > 0 ? Math.max(...data.ordersPerDay.map((d) => d.count)) : 0;
  const peakHour =
    data.peakHours.length > 0
      ? data.peakHours.reduce((max, h) => (h.orders > max.orders ? h : max), data.peakHours[0])
      : { hour: '-', orders: 0, revenue: 0 };
  console.log('quang check ', peakHour, data.peakHours);
  // Add fill colors to popular items
  const ITEM_COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5', '#d1d5db'];
  const popularItemsWithColors = data.popularItems.map((item, index) => ({
    ...item,
    fill: ITEM_COLORS[index % ITEM_COLORS.length],
  }));

  // Add fill colors to order status
  const STATUS_MAPPING: Record<string, string> = {
    completed: 'Hoàn thành',
    processing: 'Đang xử lý',
    cancelled: 'Đã hủy',
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    preparing: 'Đang chuẩn bị',
    ready: 'Sẵn sàng',
    served: 'Đã phục vụ',
  };

  const STATUS_COLORS: Record<string, string> = {
    'Hoàn thành': '#22c55e',
    'Đang xử lý': '#f59e0b',
    'Đã hủy': '#ef4444',
    'Chờ xác nhận': '#3b82f6',
    'Đã xác nhận': '#06b6d4',
    'Đang chuẩn bị': '#8b5cf6',
    'Sẵn sàng': '#10b981',
    'Đã phục vụ': '#14b8a6',
  };
  const orderStatusWithColors = data.orderStatus.map((item) => ({
    ...item,
    name: STATUS_MAPPING[item.name] || item.name,
    fill: STATUS_COLORS[STATUS_MAPPING[item.name] || item.name] || '#64748b',
  }));

  return (
    <div className="space-y-6">
      {loading && <div className="text-muted-foreground">Đang tải dữ liệu...</div>}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <ShoppingCart className="h-6 w-6 text-orange-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Tổng đơn hàng
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-xl font-bold text-gray-900 dark:text-white">
                {totalOrders.toLocaleString()}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">30 ngày qua</div>
            </div>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <BarChart3 className="h-6 w-6 text-blue-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Trung bình/ngày
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-xl font-bold text-gray-900 dark:text-white">
                {avgOrdersPerDay}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">Đơn hàng mỗi ngày</div>
            </div>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <TrendingUp className="h-6 w-6 text-green-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Cao nhất
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-xl font-bold text-gray-900 dark:text-white">
                {maxOrdersDay}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">Đơn trong 1 ngày</div>
            </div>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <Clock className="h-6 w-6 text-purple-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Giờ cao điểm
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-xl font-bold text-gray-900 dark:text-white">
                {peakHour.hour}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {peakHour.orders} đơn hàng
              </div>
            </div>
          </div>
        </MetricCard.Root>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders per Day */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Đơn hàng theo ngày</CardTitle>
            <CardDescription>Biểu đồ số lượng đơn hàng mỗi ngày trong 30 ngày qua</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-75">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.ordersPerDay}>
                  <defs>
                    <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#f97316"
                    fillOpacity={1}
                    fill="url(#colorOrders)"
                    name="Đơn hàng"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle>Giờ cao điểm</CardTitle>
            <CardDescription>Số lượng đơn hàng theo từng giờ trong ngày</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-87.5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.peakHours}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="hour"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="orders" radius={[8, 8, 0, 0]} name="Đơn hàng">
                    {data.peakHours.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.orders > 80 ? '#f97316' : '#fb923c'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Popular Items */}
        <Card>
          <CardHeader>
            <CardTitle>Món ăn phổ biến</CardTitle>
            <CardDescription>Phân bố theo số lượng bán</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-87.5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={popularItemsWithColors}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry: any) => `${entry.name} (${entry.percentage.toFixed(1)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="quantity"
                  >
                    {popularItemsWithColors.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Order Status */}
        <Card>
          <CardHeader>
            <CardTitle>Trạng thái đơn hàng</CardTitle>
            <CardDescription>Phân bố trạng thái trong tháng này</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-75 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="20%"
                  outerRadius="90%"
                  barSize={40}
                  data={orderStatusWithColors}
                >
                  <RadialBar
                    label={{ position: 'insideStart', fill: '#fff' }}
                    background
                    dataKey="value"
                  />
                  <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
                  <Tooltip />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {orderStatusWithColors.map((status) => (
                <div key={status.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: status.fill }}
                    />
                    <span className="text-sm">{status.name}</span>
                  </div>
                  <span className="text-sm font-semibold">{status.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue by Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu theo giờ</CardTitle>
            <CardDescription>Doanh thu của các giờ cao điểm</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-75">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.peakHours.filter((h) => h.orders > 2)}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="hour"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    tickFormatter={formatCurrency}
                  />
                  <Tooltip
                    formatter={(value) => [
                      new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                      }).format(value as number),
                      'Doanh thu',
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f97316"
                    strokeWidth={3}
                    dot={{ fill: '#f97316', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
