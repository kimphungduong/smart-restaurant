# KDS & Waiter System - Smart Restaurant

## Tổng quan

Hệ thống Kitchen Display System (KDS) và Waiter Management cho phép nhà hàng quản lý đơn hàng real-time với WebSocket.

## Kiến trúc

### Backend (NestJS + Socket.IO)

#### WebSocket Gateway
- **File**: `apps/api/common/gateways/events.gateway.ts`
- **Namespace**: `/events`
- **Events**:
  - `order:new` - Đơn hàng mới từ khách
  - `order:accepted` - Waiter chấp nhận đơn
  - `order:rejected` - Waiter từ chối đơn
  - `order:preparing` - Bếp bắt đầu chế biến
  - `order:ready` - Món ăn sẵn sàng
  - `order:served` - Đã phục vụ khách

#### Waiter Module
- **Controller**: `apps/api/modules/order/controllers/waiter.controller.ts`
- **Service**: `apps/api/modules/order/services/waiter.service.ts`
- **Endpoints**:
  - `GET /waiter/pending-orders` - Lấy đơn chờ xác nhận
  - `GET /waiter/orders-by-table/:tableId` - Lấy đơn theo bàn
  - `PATCH /waiter/orders/:id/accept` - Chấp nhận đơn
  - `PATCH /waiter/orders/:id/reject` - Từ chối đơn
  - `PATCH /waiter/orders/:id/served` - Đánh dấu đã phục vụ
  - `GET /waiter/ready-orders` - Lấy đơn sẵn sàng
  - `GET /waiter/active-orders` - Lấy tất cả đơn đang hoạt động

#### Kitchen Module
- **Controller**: `apps/api/modules/order/controllers/kitchen.controller.ts`
- **Service**: `apps/api/modules/order/services/kitchen.service.ts`
- **Endpoints**:
  - `GET /kitchen/queue` - Lấy hàng chờ (accepted orders)
  - `GET /kitchen/preparing` - Lấy đơn đang chế biến
  - `GET /kitchen/ready` - Lấy đơn đã sẵn sàng
  - `PATCH /kitchen/orders/:id/start-preparing` - Bắt đầu chế biến
  - `PATCH /kitchen/orders/:id/mark-ready` - Đánh dấu hoàn thành
  - `GET /kitchen/active-orders` - Lấy tất cả đơn đang hoạt động

### Frontend (React + Socket.IO Client)

#### Services
- **Socket Service**: `apps/web/src/services/socket.service.ts`
  - Quản lý kết nối WebSocket
  - Auto-reconnect
  - Event emitter/listener

#### Custom Hooks
- **useSocket**: `apps/web/src/hooks/use-socket.ts`
  - Kết nối WebSocket
  - Listen events real-time

- **useWaiterOrders**: `apps/web/src/hooks/use-waiter-orders.ts`
  - Quản lý orders cho waiter
  - Auto refresh khi có events mới
  - Mutations: accept, reject, serve

- **useKitchenOrders**: `apps/web/src/hooks/use-kitchen-orders.ts`
  - Quản lý orders cho kitchen staff
  - Auto refresh khi có events mới
  - Mutations: start preparing, mark ready

#### Pages
- **Waiter Dashboard**: `apps/web/src/pages/dashboard/waiter/index.tsx`
  - Tabs: Pending, Ready, Active
  - Real-time notifications
  - Accept/Reject orders với lý do
  - Mark as served

- **Kitchen Display**: `apps/web/src/pages/dashboard/kitchen/index.tsx`
  - Full-screen dark theme
  - Timer cho mỗi order đang chế biến
  - Color-coded urgency (>15 phút = red, >10 phút = orange)
  - Queue management
  - Start preparing / Mark ready

#### Components
- **OrderCard**: `apps/web/src/components/order-card.tsx`
  - Hiển thị thông tin order
  - Status badges
  - Action buttons
  - Modifiers và special instructions

## Flow hoạt động

```mermaid
sequenceDiagram
    Customer->>OrderService: Đặt món
    OrderService->>EventsGateway: emit order:new
    EventsGateway->>Waiter: Thông báo đơn mới
    Waiter->>WaiterService: Accept order
    WaiterService->>EventsGateway: emit order:accepted
    EventsGateway->>Kitchen: Thông báo đơn mới
    Kitchen->>KitchenService: Start preparing
    KitchenService->>EventsGateway: emit order:preparing
    Kitchen->>KitchenService: Mark ready
    KitchenService->>EventsGateway: emit order:ready
    EventsGateway->>Waiter: Thông báo món sẵn sàng
    Waiter->>WaiterService: Mark as served
    WaiterService->>EventsGateway: emit order:served
```

## Order Status Flow

```
PENDING → (waiter accepts) → ACCEPTED → (kitchen starts) → PREPARING → (kitchen completes) → READY → (waiter serves) → SERVED → COMPLETED
        ↓ (waiter rejects)
      CANCELLED
```

## Cài đặt

### Backend
```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```

### Frontend
```bash
cd apps/web
npm install socket.io-client date-fns sonner
```

## Chạy ứng dụng

### Backend
```bash
npm run dev
# Server: http://localhost:3000
# WebSocket: ws://localhost:3000/events
```

### Frontend
```bash
npm run dev:web
# App: http://localhost:5173
```

## Routes

- `/dashboard/waiter` - Trang quản lý cho Waiter
- `/dashboard/kitchen` - Trang Kitchen Display System

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## User Roles

Cập nhật enum trong `apps/api/common/enums/global.enum.ts`:
```typescript
export enum UserRole {
  ADMIN = 'ADMIN',
  BASIC = 'BASIC',
  WAITER = 'WAITER',
  KITCHEN_STAFF = 'KITCHEN_STAFF',
}
```

## Features

### Waiter Features
✅ Real-time order notifications
✅ View pending orders by table
✅ Accept/Reject orders với lý do
✅ View ready orders
✅ Mark orders as served
✅ View all active orders

### Kitchen Features
✅ Real-time order queue
✅ Timer cho mỗi order đang chế biến
✅ Color-coded urgency alerts
✅ Start preparing orders
✅ Mark orders as ready
✅ Full-screen dark mode display

### Technical Features
✅ WebSocket real-time updates
✅ Auto-reconnect
✅ TypeScript types
✅ React Query caching
✅ Optimistic updates
✅ Error handling
✅ Toast notifications

## Troubleshooting

### WebSocket không kết nối
- Kiểm tra API server đang chạy
- Kiểm tra CORS settings trong gateway
- Check browser console cho errors

### Orders không cập nhật real-time
- Verify WebSocket connection status
- Check network tab trong devtools
- Ensure React Query cache invalidation đang hoạt động

## Tương lai

- [ ] Sound notifications cho orders mới
- [ ] Push notifications
- [ ] Order history và analytics
- [ ] Print receipts
- [ ] Multi-language support
- [ ] Mobile responsive improvements
