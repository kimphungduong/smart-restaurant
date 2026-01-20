export const OrderItemStatus = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  PREPARING: 'preparing',
  READY: 'ready',
  SERVED: 'served',
  CANCELLED: 'cancelled',
} as const;

export type OrderItemStatusType = (typeof OrderItemStatus)[keyof typeof OrderItemStatus];

export interface OrderItem {
  id: string;
  menuItemId: string;
  quantity: number;
  price: number;
  notes?: string;
  status?: OrderItemStatusType;
  batchId?: string;
  createdAt?: string;
  modifiers?: Array<{
    id: string;
    name: string;
    priceAdjustment: number;
  }>;
  menuItem?: {
    id: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    prepTimeMinutes?: number;
  };
}

export const OrderStatus = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  PREPARING: 'preparing',
  READY: 'ready',
  SERVED: 'served',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export type OrderStatusType = (typeof OrderStatus)[keyof typeof OrderStatus];

export interface Order {
  id: string;
  tableId: string;
  table?: {
    id: string;
    tableNumber: string;
    location?: string;
    capacity?: number;
  };
  status: OrderStatusType;
  totalAmount: number;
  notes?: string;
  items: OrderItem[];
  guestCount: number;
  createdAt: string;
  updatedAt: string;
}
