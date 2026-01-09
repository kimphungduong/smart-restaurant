# Complete Order Flow - Customer to Kitchen

## Flow tổng quan

```
Customer (web-customer) → Waiter (web) → Kitchen (web) → Waiter → Customer
```

## Chi tiết từng bước

### 1. Customer đặt món (web-customer)

**File:** `apps/web-customer/src/features/customer/order/pages/cart/index.tsx`

- Khách hàng thêm món vào giỏ hàng
- Click "Gửi yêu cầu gọi món"
- Gọi API: `POST /order` với data:
  ```typescript
  {
    tableId: string,
    items: [...],
    notes?: string
  }
  ```

**Backend:** `apps/api/modules/order/services/order.service.ts`
- Tạo order với `status: PENDING`
- Lưu vào database
- **Emit WebSocket event:** `order:new` → Gửi đến room "waiters"

**Toast Message:** "Đơn hàng đã được gửi! Đang chờ nhân viên xác nhận..."

---

### 2. Waiter nhận notification (web)

**File:** `apps/web/src/pages/dashboard/waiter/index.tsx`

**Hook:** `useWaiterOrders()` - `apps/web/src/hooks/use-waiter-orders.ts`
- Lắng nghe event `order:new` qua WebSocket
- Auto refresh danh sách pending orders
- Hiển thị badge số lượng orders chờ

**UI:**
- Tab "Chờ xác nhận" hiển thị order mới
- Thông tin: Bàn, món ăn, tổng tiền, thời gian
- 2 actions: "Chấp nhận" hoặc "Từ chối"

---

### 3. Waiter Accept Order

**API:** `PATCH /waiter/orders/:id/accept`

**Backend:** `apps/api/modules/order/services/waiter.service.ts`
- Update order `status: ACCEPTED`
- **Emit WebSocket event:** `order:accepted` → Gửi đến room "kitchen"

**Customer nhận update:**
- WebSocket event `order:accepted`
- Toast: "✅ Đơn hàng đã được chấp nhận! Bếp đang chuẩn bị món..."
- Tracking page tự động cập nhật

---

### 4. Kitchen nhận order (web)

**File:** `apps/web/src/pages/dashboard/kitchen/index.tsx`

**Hook:** `useKitchenOrders()` - `apps/web/src/hooks/use-kitchen-orders.ts`
- Lắng nghe event `order:accepted` qua WebSocket
- Order xuất hiện trong "HÀNG CHỜ"

**UI Features:**
- Full-screen dark theme
- Card hiển thị: Bàn, items, modifiers, special instructions
- Button: "BẮT ĐẦU CHẾ BIẾN"

---

### 5. Kitchen Start Preparing

**API:** `PATCH /kitchen/orders/:id/start-preparing`

**Backend:** `apps/api/modules/order/services/kitchen.service.ts`
- Update order `status: PREPARING`
- **Emit WebSocket event:** `order:preparing` → Broadcast

**KDS UI:**
- Order chuyển sang section "ĐANG CHẾ BIẾN"
- Timer bắt đầu đếm
- Color warning:
  - Normal: < 10 phút
  - Orange: 10-15 phút
  - Red + pulse: > 15 phút

**Customer nhận update:**
- Toast: "👨‍🍳 Đầu bếp đang chế biến món ăn của bạn"
- Tracking page cập nhật

---

### 6. Kitchen Mark Ready

**API:** `PATCH /kitchen/orders/:id/mark-ready`

**Backend:** `apps/api/modules/order/services/kitchen.service.ts`
- Update order `status: READY`
- **Emit WebSocket event:** `order:ready` → Gửi đến "waiters" + broadcast

**Waiter nhận notification:**
- Order xuất hiện trong tab "Sẵn sàng"
- Sẵn sàng để phục vụ

**Customer nhận update:**
- Toast: "🍽️ Món ăn đã sẵn sàng! Nhân viên sẽ mang đến bàn ngay"

---

### 7. Waiter Mark as Served

**API:** `PATCH /waiter/orders/:id/served`

**Backend:** `apps/api/modules/order/services/waiter.service.ts`
- Update order `status: SERVED`
- **Emit WebSocket event:** `order:served` → Broadcast

**Customer nhận update:**
- Toast: "✨ Món ăn đã được phục vụ. Chúc quý khách ngon miệng!"
- Tracking page hoàn thành

---

## Rejection Flow

### Waiter Reject Order

**API:** `PATCH /waiter/orders/:id/reject`
**Body:** `{ reason: string }`

**Backend:**
- Update order `status: CANCELLED`
- Thêm rejection reason vào notes
- **Emit event:** `order:rejected`

**Customer nhận update:**
- Toast: "❌ Đơn hàng đã bị hủy. Vui lòng liên hệ nhân viên để biết thêm chi tiết."

---

## WebSocket Events Summary

| Event | From | To | Description |
|-------|------|----|----|
| `order:new` | Order Service | Waiters | Đơn mới từ customer |
| `order:accepted` | Waiter Service | Kitchen | Waiter accept |
| `order:rejected` | Waiter Service | All | Waiter reject |
| `order:preparing` | Kitchen Service | All | Kitchen bắt đầu nấu |
| `order:ready` | Kitchen Service | Waiters + All | Món sẵn sàng |
| `order:served` | Waiter Service | All | Đã phục vụ |

---

## Order Status Flow

```
PENDING (customer tạo)
   ↓ waiter accept
ACCEPTED
   ↓ kitchen start
PREPARING
   ↓ kitchen mark ready
READY
   ↓ waiter serve
SERVED
   ↓ payment done
COMPLETED

Hoặc:
PENDING → (waiter reject) → CANCELLED
```

---

## Testing Flow

### 1. Start Backend
```bash
npm run dev
# Server: http://localhost:3000
# WebSocket: ws://localhost:3000/events
```

### 2. Start Web (Admin/Waiter/Kitchen)
```bash
cd apps/web
npm run dev
# http://localhost:5173
```

### 3. Start Web-Customer
```bash
cd apps/web-customer
npm run dev
# http://localhost:5174
```

### 4. Test Scenario

1. **Customer:**
   - Mở `http://localhost:5174`
   - Scan QR hoặc nhập table ID
   - Thêm món vào giỏ → Click "Gửi yêu cầu gọi món"
   - Xem tracking page

2. **Waiter:**
   - Mở `http://localhost:5173/dashboard/waiter`
   - Tab "Chờ xác nhận" sẽ có order mới
   - Click "Chấp nhận"
   - → Customer tracking page tự động update

3. **Kitchen:**
   - Mở `http://localhost:5173/dashboard/kitchen`
   - Order xuất hiện trong "HÀNG CHỜ"
   - Click "BẮT ĐẦU CHẾ BIẾN"
   - Timer bắt đầu chạy
   - Click "HOÀN THÀNH"
   - → Customer và Waiter nhận notification

4. **Waiter:**
   - Tab "Sẵn sàng" có order
   - Click "Đã phục vụ"
   - → Customer nhận notification hoàn thành

---

## Real-time Features

✅ Customer nhận updates ngay lập tức khi:
- Waiter accept/reject
- Kitchen start preparing
- Kitchen mark ready
- Waiter serve

✅ Waiter nhận notifications khi:
- Customer tạo order mới
- Kitchen mark ready

✅ Kitchen nhận notifications khi:
- Waiter accept order

✅ Toast notifications với emoji và messages rõ ràng

✅ Tracking page auto-update không cần refresh

✅ Badge counters cập nhật real-time

---

## Files Modified

### Backend
- `apps/api/common/gateways/events.gateway.ts` - WebSocket gateway
- `apps/api/modules/order/services/order.service.ts` - Emit order:new
- `apps/api/modules/order/controllers/waiter.controller.ts` - Waiter endpoints
- `apps/api/modules/order/services/waiter.service.ts` - Waiter logic + events
- `apps/api/modules/order/controllers/kitchen.controller.ts` - Kitchen endpoints
- `apps/api/modules/order/services/kitchen.service.ts` - Kitchen logic + events

### Frontend (web)
- `apps/web/src/services/socket.service.ts` - Socket service
- `apps/web/src/hooks/use-socket.ts` - Socket hook
- `apps/web/src/hooks/use-waiter-orders.ts` - Waiter orders hook
- `apps/web/src/hooks/use-kitchen-orders.ts` - Kitchen orders hook
- `apps/web/src/pages/dashboard/waiter/index.tsx` - Waiter UI
- `apps/web/src/pages/dashboard/kitchen/index.tsx` - Kitchen UI
- `apps/web/src/components/order-card.tsx` - Shared order card

### Frontend (web-customer)
- `apps/web-customer/src/services/socket.service.ts` - Socket service
- `apps/web-customer/src/features/customer/order/pages/cart/index.tsx` - Cart + order creation
- `apps/web-customer/src/features/customer/order/pages/tracking/index.tsx` - Real-time tracking

---

## Notes

- WebSocket namespace: `/events`
- Auto-reconnect enabled
- Fallback polling mỗi 30s
- TypeScript typed events
- Toast notifications với sonner
- Responsive UI
- Dark mode support
