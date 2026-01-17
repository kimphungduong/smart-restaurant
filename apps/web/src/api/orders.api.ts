import { client } from './axios';
import { Order } from './entities';

type ApiResponse<T> = {
  statusCode: number;
  message: string;
  data: T;
};

// Waiter API
export const waiterApi = {
  getPendingOrders: () =>
    client.get<ApiResponse<Order[]>>('/waiter/pending-orders').then((res) => res.data.data),

  getOrdersByTable: (tableId: string) =>
    client
      .get<ApiResponse<Order[]>>(`/waiter/orders-by-table/${tableId}`)
      .then((res) => res.data.data),

  acceptOrder: (orderId: string) =>
    client
      .patch<ApiResponse<Order>>(`/waiter/orders/${orderId}/accept`)
      .then((res) => res.data.data),

  // Accept pending items in an order (optionally by batch)
  acceptOrderItems: (orderId: string, batchId?: string) =>
    client
      .post<ApiResponse<Order>>(`/order/${orderId}/accept-items`, { batchId })
      .then((res) => res.data.data),

  rejectOrder: (orderId: string, reason?: string) =>
    client
      .patch<ApiResponse<Order>>(`/waiter/orders/${orderId}/reject`, { reason })
      .then((res) => res.data.data),

  markAsServed: (orderId: string) =>
    client
      .patch<ApiResponse<Order>>(`/waiter/orders/${orderId}/served`)
      .then((res) => res.data.data),

  getReadyOrders: () =>
    client.get<ApiResponse<Order[]>>('/waiter/ready-orders').then((res) => res.data.data),

  getActiveOrders: () =>
    client.get<ApiResponse<Order[]>>('/waiter/active-orders').then((res) => res.data.data),
};

// Kitchen API
export const kitchenApi = {
  getKitchenQueue: () =>
    client.get<ApiResponse<Order[]>>('/kitchen/queue').then((res) => res.data.data),

  getPreparingOrders: () =>
    client.get<ApiResponse<Order[]>>('/kitchen/preparing').then((res) => res.data.data),

  getReadyOrders: () =>
    client.get<ApiResponse<Order[]>>('/kitchen/ready').then((res) => res.data.data),

  startPreparing: (orderId: string) =>
    client
      .patch<ApiResponse<Order>>(`/kitchen/orders/${orderId}/start-preparing`)
      .then((res) => res.data.data),

  markAsReady: (orderId: string) =>
    client
      .patch<ApiResponse<Order>>(`/kitchen/orders/${orderId}/mark-ready`)
      .then((res) => res.data.data),

  getActiveOrders: () =>
    client.get<ApiResponse<Order[]>>('/kitchen/active-orders').then((res) => res.data.data),
};

// Management API
export const managementApi = {
  getOrders: () => 
    client.get<ApiResponse<Order[]>>('/order').then((res) => res.data.data),
};
