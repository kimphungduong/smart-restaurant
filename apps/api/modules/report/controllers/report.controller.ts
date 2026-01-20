import { ResponseBuilder } from '@app/common';
import { Controller, Get, Query } from '@nestjs/common';

import { ReportQueryDto } from '../dtos/report-query.dto';
import { ReportService } from '../services/report.service';

@Controller('api/report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  /**
   * Get revenue report with time series data
   * @param query - startDate, endDate, timeRange (daily, weekly, monthly)
   * @returns Revenue data grouped by time range and summary statistics
   */
  @Get('revenue')
  async getRevenueReport(@Query() query: ReportQueryDto) {
    const result = await this.reportService.getRevenueReport(query);
    return ResponseBuilder.createResponse({
      data: result,
      message: 'Revenue report retrieved successfully',
    });
  }

  /**
   * Get top menu items by revenue
   * @param query - startDate, endDate
   * @returns Top selling menu items sorted by revenue
   */
  @Get('top-items')
  async getTopMenuItems(@Query() query: ReportQueryDto, @Query('limit') limit?: string) {
    const topItems = await this.reportService.getTopMenuItems(query, limit ? parseInt(limit) : 10);
    return {
      data: topItems,
      message: 'Top menu items retrieved successfully',
    };
  }

  /**
   * Get analytics data including orders per day, peak hours, popular items
   * @param query - startDate, endDate
   * @returns Comprehensive analytics data for dashboard
   */
  @Get('analytics')
  async getAnalyticsData(@Query() query: ReportQueryDto) {
    const analytics = await this.reportService.getAnalyticsData(query);
    return {
      data: analytics,
      message: 'Analytics data retrieved successfully',
    };
  }

  /**
   * Get summary statistics
   * @param query - startDate, endDate
   * @returns Summary statistics including total revenue, orders, avg order value
   */
  @Get('summary')
  async getSummaryStats(@Query() query: ReportQueryDto) {
    const summary = await this.reportService.getSummaryStats(query);
    return {
      data: summary,
      message: 'Summary statistics retrieved successfully',
    };
  }

  /**
   * Get dashboard overview with today's stats, 7-day trend, and recent activity
   * @returns Dashboard overview data for home page
   */
  @Get('dashboard')
  async getDashboardOverview() {
    const overview = await this.reportService.getDashboardOverview();
    return {
      data: overview,
      message: 'Dashboard overview retrieved successfully',
    };
  }
}
