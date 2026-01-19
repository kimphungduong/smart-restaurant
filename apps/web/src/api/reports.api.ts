import { client as axiosInstance } from './axios';

export interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
}

export interface TopMenuItem {
  id: string;
  name: string;
  imageUrl?: string | null;
  revenue: number;
  quantity: number;
  orders: number;
}

export interface PeakHourData {
  hour: string;
  orders: number;
  revenue: number;
}

export interface PopularItemData {
  name: string;
  quantity: number;
  percentage: number;
}

export interface OrderStatusData {
  name: string;
  value: number;
}

export interface AnalyticsData {
  ordersPerDay: Array<{ date: string; count: number }>;
  peakHours: PeakHourData[];
  popularItems: PopularItemData[];
  orderStatus: OrderStatusData[];
}

export interface SummaryStats {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalItems: number;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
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

export type TimeRange = 'daily' | 'weekly' | 'monthly';

interface ApiResponse<T> {
  data: T;
  message: string;
}

// Get revenue report by time range
export const getRevenueReport = async (
  startDate: string,
  endDate: string,
  timeRange: TimeRange = 'daily'
): Promise<{ data: RevenueData[]; summary: SummaryStats }> => {
  const response = await axiosInstance.get('/report/revenue', {
    params: { startDate, endDate, timeRange },
  });
  return { data: response.data.data.data, summary: response.data.data.summary };
};

// Get top revenue by menu items
export const getTopMenuItems = async (
  startDate: string,
  endDate: string,
  limit: number = 10
): Promise<TopMenuItem[]> => {
  const response = await axiosInstance.get<ApiResponse<TopMenuItem[]>>('/report/top-items', {
    params: { startDate, endDate, limit },
  });
  return response.data.data;
};

// Get analytics data (orders per day, peak hours, popular items)
export const getAnalyticsData = async (
  startDate: string,
  endDate: string
): Promise<AnalyticsData> => {
  const response = await axiosInstance.get<ApiResponse<AnalyticsData>>('/report/analytics', {
    params: { startDate, endDate },
  });
  return response.data.data;
};

// Get summary statistics
export const getSummaryStats = async (
  startDate: string,
  endDate: string
): Promise<SummaryStats> => {
  const response = await axiosInstance.get<ApiResponse<SummaryStats>>('/report/summary', {
    params: { startDate, endDate },
  });
  return response.data.data;
};

// Get dashboard overview
export const getDashboardOverview = async (): Promise<DashboardOverview> => {
  const response = await axiosInstance.get<ApiResponse<DashboardOverview>>('/report/dashboard');
  return response.data.data;
};
