export interface RevenueDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface TopMenuItem {
  id: string;
  name: string;
  imageUrl: string | null;
  revenue: number;
  quantity: number;
  orders: number;
}

export interface SummaryStats {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalItems: number;
}

export interface AnalyticsData {
  ordersPerDay: Array<{ date: string; count: number }>;
  peakHours: Array<{ hour: string; orders: number; revenue: number }>;
  popularItems: Array<{ name: string; quantity: number; percentage: number }>;
  orderStatus: Array<{ name: string; value: number }>;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: Date;
  table?: { number: string };
}

export interface DashboardOverview {
  todayStats: {
    revenue: number;
    orders: number;
    averageOrderValue: number;
    completedOrders: number;
  };
  last7DaysRevenue: Array<{ date: string; revenue: number }>;
  recentOrders: RecentOrder[];
  topItems: Array<{ name: string; quantity: number; revenue: number }>;
  orderStatusDistribution: Array<{ name: string; value: number }>;
}
