import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import {
  BarChart3,
  DollarSign,
  PieChart as PieChartIcon,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { DateRange } from 'react-day-picker';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getTopMenuItems, TopMenuItem } from '@/api/reports.api';
import { MetricCard } from '@/components/metric-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface TopItemsReportProps {
  dateRange?: DateRange;
}

const COLORS = [
  '#f97316',
  '#fb923c',
  '#fdba74',
  '#fed7aa',
  '#ffedd5',
  '#dc2626',
  '#ef4444',
  '#f87171',
  '#fca5a5',
  '#fecaca',
];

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
        <p className="text-sm font-semibold">{payload[0].payload.name}</p>
        <p className="text-sm text-primary">Doanh thu: {formatCurrency(payload[0].value)}</p>
        <p className="text-sm text-muted-foreground">Số lượng: {payload[0].payload.quantity}</p>
        <p className="text-sm text-muted-foreground">Đơn hàng: {payload[0].payload.orders}</p>
      </div>
    );
  }
  return null;
};

export function TopItemsReport({ dateRange }: TopItemsReportProps) {
  const [viewType, setViewType] = useState<'revenue' | 'quantity'>('revenue');
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');
  const [data, setData] = useState<TopMenuItem[]>([]);
  const [, setLoading] = useState(false);

  // Fetch data when dateRange changes
  useEffect(() => {
    if (!dateRange?.from || !dateRange?.to) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getTopMenuItems(
          format(dateRange.from!, 'yyyy-MM-dd'),
          format(dateRange.to!, 'yyyy-MM-dd'),
          10
        );
        setData(result);
      } catch (error) {
        console.error('Error fetching top items:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalQuantity = data.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <DollarSign className="h-6 w-6 text-orange-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm  text-gray-600 dark:text-gray-300">
                Tổng doanh thu món bán chạy
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalRevenue)}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Top {data.length} món ăn
              </div>
            </div>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <ShoppingCart className="h-6 w-6 text-blue-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm  text-gray-600 dark:text-gray-300">
                Tổng số lượng bán
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-xl font-bold text-gray-900 dark:text-white">
                {totalQuantity.toLocaleString()}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">Món</div>
            </div>
          </div>
        </MetricCard.Root>

        <MetricCard.Root>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className="shrink-0">
              <TrendingUp className="h-6 w-6 text-green-500" />
            </MetricCard.Icon>
            <div className="flex-1 min-w-0 space-y-1">
              <MetricCard.TextMuted className="text-sm  text-gray-600 dark:text-gray-300">
                Món bán chạy nhất
              </MetricCard.TextMuted>
              <MetricCard.TextEmphasis className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
                {data[0]?.name}
              </MetricCard.TextEmphasis>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {formatCurrency(data[0]?.revenue)}
              </div>
            </div>
          </div>
        </MetricCard.Root>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Top món ăn bán chạy</CardTitle>
              <CardDescription className="mt-1">
                Xếp hạng theo doanh thu và số lượng bán
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {/* View Type Selector */}
              <div className="inline-flex items-center rounded-lg bg-muted p-1 text-muted-foreground">
                <button
                  onClick={() => setViewType('revenue')}
                  className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
                    viewType === 'revenue'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Doanh thu
                </button>
                <button
                  onClick={() => setViewType('quantity')}
                  className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
                    viewType === 'quantity'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Số lượng
                </button>
              </div>

              {/* Chart Type Selector */}
              <div className="inline-flex items-center rounded-lg bg-muted p-1 text-muted-foreground">
                <button
                  onClick={() => setChartType('bar')}
                  className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-md px-2 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
                    chartType === 'bar'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <BarChart3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setChartType('pie')}
                  className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-md px-2 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
                    chartType === 'pie'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <PieChartIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-125">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={data} layout="vertical" margin={{ left: 100 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    type="number"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    tickFormatter={(value) =>
                      viewType === 'revenue' ? `${(value / 1000000).toFixed(0)}M` : value
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    width={100}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey={viewType === 'revenue' ? 'revenue' : 'quantity'}
                    radius={[0, 8, 8, 0]}
                  >
                    {data.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <PieChart>
                  <Pie
                    data={data as any[]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => entry.name}
                    outerRadius={150}
                    fill="#8884d8"
                    dataKey={viewType === 'revenue' ? 'revenue' : 'quantity'}
                  >
                    {data.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Table View */}
      <Card>
        <CardHeader>
          <CardTitle>Chi tiết món ăn</CardTitle>
          <CardDescription>Danh sách đầy đủ các món bán chạy nhất</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-muted">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Món ăn</th>
                  <th className="px-4 py-3 text-right">Doanh thu</th>
                  <th className="px-4 py-3 text-right">Số lượng</th>
                  <th className="px-4 py-3 text-right">Đơn hàng</th>
                  <th className="px-4 py-3 text-right">TB/Đơn</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={item.id} className="border-b hover:bg-muted/50">
                    <td className="px-4 py-4 font-medium">
                      <div className="flex items-center gap-2">
                        <span className={`text-lg ${index < 3 ? 'text-primary' : ''}`}>
                          {index + 1}
                        </span>
                        {index < 3 && (
                          <span className="material-symbols-outlined text-primary text-sm">
                            {index === 0 ? 'trophy' : 'military_tech'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl || 'https://via.placeholder.com/48'}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <span className="font-medium">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-primary">
                      {formatCurrency(item.revenue)}
                    </td>
                    <td className="px-4 py-4 text-right">{item.quantity.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right">{item.orders.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right">
                      {(item.quantity / item.orders).toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
