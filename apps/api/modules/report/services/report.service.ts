import { Between, In, Repository } from 'typeorm';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { MenuItemEntity } from '../../menu/entities/menu-item.entity';
import { BillEntity, BillStatus } from '../../order/entities/bill.entity';
import { OrderItemEntity } from '../../order/entities/order-item.entity';
import { OrderEntity, OrderStatus } from '../../order/entities/order.entity';
import { ReportQueryDto, TimeRange } from '../dtos/report-query.dto';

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

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(BillEntity)
    private readonly billRepository: Repository<BillEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(OrderItemEntity)
    private readonly orderItemRepository: Repository<OrderItemEntity>,
    @InjectRepository(MenuItemEntity)
    private readonly menuItemRepository: Repository<MenuItemEntity>,
  ) {}

  /**
   * Get revenue report with time series data
   */
  async getRevenueReport(query: ReportQueryDto): Promise<{
    data: RevenueDataPoint[];
    summary: SummaryStats;
  }> {
    const startDate = new Date(query.startDate);
    const endDate = new Date(query.endDate);

    // Get all paid bills within the date range
    const bills = await this.billRepository.find({
      where: {
        status: BillStatus.PAID,
        createdAt: Between(startDate, endDate),
      },
      relations: ['order'],
      order: { createdAt: 'ASC' },
    });

    // Group data by time range
    const dataMap = new Map<string, { revenue: number; orders: number }>();

    bills.forEach(bill => {
      const dateKey = this.formatDateByTimeRange(
        bill.createdAt,
        query.timeRange || TimeRange.DAILY,
      );
      const current = dataMap.get(dateKey) || { revenue: 0, orders: 0 };
      current.revenue += Number(bill.total);
      current.orders += 1;
      dataMap.set(dateKey, current);
    });

    // Convert to array and fill missing dates
    const data: RevenueDataPoint[] = [];
    const dates = this.generateDateRange(startDate, endDate, query.timeRange || TimeRange.DAILY);

    dates.forEach(date => {
      const dateKey = this.formatDateByTimeRange(date, query.timeRange || TimeRange.DAILY);
      const stats = dataMap.get(dateKey) || { revenue: 0, orders: 0 };
      data.push({
        date: dateKey,
        revenue: stats.revenue,
        orders: stats.orders,
      });
    });

    // Calculate summary stats
    const totalRevenue = bills.reduce((sum, bill) => sum + Number(bill.total), 0);
    const totalOrders = bills.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const orderIds = bills.map(bill => bill.orderId);
    const orderItems =
      orderIds.length > 0
        ? await this.orderItemRepository.count({ where: { orderId: In(orderIds) } })
        : 0;

    return {
      data,
      summary: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        totalItems: orderItems,
      },
    };
  }

  /**
   * Get top menu items by revenue or quantity
   */
  async getTopMenuItems(query: ReportQueryDto, limit = 10): Promise<TopMenuItem[]> {
    const startDate = new Date(query.startDate);
    const endDate = new Date(query.endDate);

    // Get all completed orders within date range
    const orders = await this.orderRepository.find({
      where: {
        status: OrderStatus.COMPLETED,
        createdAt: Between(startDate, endDate),
      },
      relations: ['items', 'items.menuItem'],
    });

    // Aggregate menu item statistics
    const itemStatsMap = new Map<
      string,
      { item: MenuItemEntity; revenue: number; quantity: number; orderCount: Set<string> }
    >();

    orders.forEach(order => {
      order.items.forEach(orderItem => {
        if (!orderItem.menuItem) return;

        const key = orderItem.menuItemId;
        const current = itemStatsMap.get(key) || {
          item: orderItem.menuItem,
          revenue: 0,
          quantity: 0,
          orderCount: new Set<string>(),
        };

        const itemTotal = Number(orderItem.price) * orderItem.quantity;
        current.revenue += itemTotal;
        current.quantity += orderItem.quantity;
        current.orderCount.add(order.id);
        itemStatsMap.set(key, current);
      });
    });

    // Convert to array and sort by revenue
    const topItems: TopMenuItem[] = Array.from(itemStatsMap.values())
      .map(stats => ({
        id: stats.item.id,
        name: stats.item.name,
        imageUrl: stats.item.imageUrl || null,
        revenue: stats.revenue,
        quantity: stats.quantity,
        orders: stats.orderCount.size,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);

    return topItems;
  }

  /**
   * Get analytics data including orders per day, peak hours, popular items, order status
   */
  async getAnalyticsData(query: ReportQueryDto): Promise<AnalyticsData> {
    const startDate = new Date(query.startDate);
    const endDate = new Date(query.endDate);

    // 1. Orders per day
    const orders = await this.orderRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
      order: { createdAt: 'ASC' },
    });

    const ordersPerDayMap = new Map<string, number>();
    orders.forEach(order => {
      const dateKey = this.formatDateByTimeRange(order.createdAt, TimeRange.DAILY);
      ordersPerDayMap.set(dateKey, (ordersPerDayMap.get(dateKey) || 0) + 1);
    });

    const dates = this.generateDateRange(startDate, endDate, TimeRange.DAILY);
    const ordersPerDay = dates.map(date => ({
      date: this.formatDateByTimeRange(date, TimeRange.DAILY),
      count: ordersPerDayMap.get(this.formatDateByTimeRange(date, TimeRange.DAILY)) || 0,
    }));

    // 2. Peak hours - aggregate orders and revenue by hour
    const bills = await this.billRepository.find({
      where: {
        status: BillStatus.PAID,
        createdAt: Between(startDate, endDate),
      },
    });

    const peakHoursMap = new Map<number, { orders: number; revenue: number }>();
    orders.forEach(order => {
      const hour = order.createdAt.getHours();
      const current = peakHoursMap.get(hour) || { orders: 0, revenue: 0 };
      current.orders += 1;
      peakHoursMap.set(hour, current);
    });

    bills.forEach(bill => {
      const hour = bill.createdAt.getHours();
      const current = peakHoursMap.get(hour) || { orders: 0, revenue: 0 };
      current.revenue += Number(bill.total);
      peakHoursMap.set(hour, current);
    });

    const peakHours = Array.from(peakHoursMap.entries())
      .map(([hour, stats]) => ({
        hour: `${hour}h`,
        orders: stats.orders,
        revenue: stats.revenue,
      }))
      .sort((a, b) => {
        const hourA = parseInt(a.hour);
        const hourB = parseInt(b.hour);
        return hourA - hourB;
      });

    // 3. Popular items by quantity
    const orderItems = await this.orderItemRepository.find({
      where:
        orders.length > 0 ? { orderId: Between(orders[0].id, orders[orders.length - 1].id) } : {},
      relations: ['menuItem'],
    });

    const itemQuantityMap = new Map<string, { name: string; quantity: number }>();
    orderItems.forEach(item => {
      if (!item.menuItem) return;
      const current = itemQuantityMap.get(item.menuItemId) || {
        name: item.menuItem.name,
        quantity: 0,
      };
      current.quantity += item.quantity;
      itemQuantityMap.set(item.menuItemId, current);
    });

    const totalQuantity = Array.from(itemQuantityMap.values()).reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    const popularItems = Array.from(itemQuantityMap.values())
      .map(item => ({
        name: item.name,
        quantity: item.quantity,
        percentage: totalQuantity > 0 ? (item.quantity / totalQuantity) * 100 : 0,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Add "Others" category if there are more items
    if (itemQuantityMap.size > 5) {
      const topQuantity = popularItems.reduce((sum, item) => sum + item.quantity, 0);
      const othersQuantity = totalQuantity - topQuantity;
      popularItems.push({
        name: 'Khác',
        quantity: othersQuantity,
        percentage: totalQuantity > 0 ? (othersQuantity / totalQuantity) * 100 : 0,
      });
    }

    // 4. Order status distribution
    const statusCounts = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('order.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('order.status')
      .getRawMany();

    const statusNameMap: Record<string, string> = {
      [OrderStatus.PENDING]: 'Chờ xác nhận',
      [OrderStatus.ACCEPTED]: 'Đã xác nhận',
      [OrderStatus.PREPARING]: 'Đang chuẩn bị',
      [OrderStatus.READY]: 'Sẵn sàng',
      [OrderStatus.SERVED]: 'Đã phục vụ',
      [OrderStatus.COMPLETED]: 'Hoàn thành',
      [OrderStatus.CANCELLED]: 'Đã hủy',
    };

    const orderStatus = statusCounts.map(item => ({
      name: statusNameMap[item.status] || item.status,
      value: parseInt(item.count),
    }));

    return {
      ordersPerDay,
      peakHours,
      popularItems,
      orderStatus,
    };
  }

  /**
   * Get summary statistics for the given period
   */
  async getSummaryStats(query: ReportQueryDto): Promise<SummaryStats> {
    const startDate = new Date(query.startDate);
    const endDate = new Date(query.endDate);

    const bills = await this.billRepository.find({
      where: {
        status: BillStatus.PAID,
        createdAt: Between(startDate, endDate),
      },
    });

    const totalRevenue = bills.reduce((sum, bill) => sum + Number(bill.total), 0);
    const totalOrders = bills.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const orderIds = bills.map(bill => bill.orderId);
    const orderItems = await this.orderItemRepository.count({
      where:
        orderIds.length > 0 ? { orderId: Between(orderIds[0], orderIds[orderIds.length - 1]) } : {},
    });

    return {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      totalItems: orderItems,
    };
  }

  /**
   * Format date based on time range
   */
  private formatDateByTimeRange(date: Date, timeRange: TimeRange): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    switch (timeRange) {
      case TimeRange.DAILY:
        return `${day}/${month}`;
      case TimeRange.WEEKLY:
        const weekNumber = this.getWeekNumber(date);
        return `Tuần ${weekNumber}`;
      case TimeRange.MONTHLY:
        return `${month}/${year}`;
      default:
        return `${day}/${month}`;
    }
  }

  /**
   * Generate date range array
   */
  private generateDateRange(startDate: Date, endDate: Date, timeRange: TimeRange): Date[] {
    const dates: Date[] = [];
    const current = new Date(startDate);

    while (current <= endDate) {
      dates.push(new Date(current));

      switch (timeRange) {
        case TimeRange.DAILY:
          current.setDate(current.getDate() + 1);
          break;
        case TimeRange.WEEKLY:
          current.setDate(current.getDate() + 7);
          break;
        case TimeRange.MONTHLY:
          current.setMonth(current.getMonth() + 1);
          break;
      }
    }

    return dates;
  }

  /**
   * Get week number of the year
   */
  private getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }
}
