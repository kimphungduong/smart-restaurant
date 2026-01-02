# 🍽️ Smart Restaurant - Customer Web App

Ứng dụng web dành cho khách hàng nhà hàng thông minh. Cho phép khách hàng xem thực đơn, đặt món và theo dõi đơn hàng trực tiếp từ bàn ăn.

## ✨ Tính năng chính

- **Quét QR Code**: Quét mã QR tại bàn để truy cập thực đơn
- **Xem thực đơn**: Duyệt các món ăn theo danh mục, tìm kiếm
- **Chi tiết món ăn**: Xem mô tả, hình ảnh, giá và các tùy chọn
- **Giỏ hàng**: Thêm món, chỉnh số lượng, ghi chú đặc biệt
- **Đặt món**: Gửi đơn hàng trực tiếp đến bếp
- **Theo dõi đơn**: Xem trạng thái đơn hàng real-time
- **Thanh toán**: Xem hóa đơn và thanh toán

## 🛠️ Công nghệ sử dụng

- **React 18** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Sonner** - Toast Notifications

---

## 🚀 Cài đặt và Chạy

### Yêu cầu hệ thống

- Node.js >= 18.0.0
- npm >= 9.0.0

### Các bước cài đặt

1. **Clone repository**
   ```bash
   git clone https://github.com/mquangcao/smart-restaurant.git
   cd smart-restaurant
   ```

2. **Cài đặt dependencies**
   ```bash
   npm install
   ```

3. **Chạy ứng dụng development**
   ```bash
   cd apps/web-customer
   npm run dev
   ```

4. **Truy cập ứng dụng**
   
   Mở trình duyệt và truy cập: `http://localhost:5173`

### Build Production

```bash
npm run build
npm run preview
```

---

## 📁 Cấu trúc thư mục

```
apps/web-customer/
├── src/
│   ├── features/           # Feature modules
│   │   └── customer/       # Customer-facing features
│   │       ├── menu/       # Menu browsing
│   │       └── order/      # Order management
│   ├── providers/          # React Context Providers
│   │   ├── cart-context.tsx
│   │   └── table-session-context.tsx
│   ├── services/           # API Client
│   ├── routes/             # Route definitions
│   └── app.tsx             # Main App component
├── public/                 # Static assets
└── index.html              # Entry HTML
```

## 📝 Ghi chú phát triển

- Sử dụng **Feature-based structure** để tổ chức code
- Mỗi feature có `pages/`, `components/`, và `hooks/` riêng
- State management sử dụng **React Context** (Cart, TableSession)
- API calls được tập trung trong `services/api-client.ts`

## ⚙️ Cấu hình môi trường

Tạo file `.env` trong thư mục `apps/web-customer`:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_NAME=Smart Restaurant
```

| Biến | Mô tả | Mặc định |
|------|-------|----------|
| `VITE_API_BASE_URL` | URL của Backend API | `http://localhost:3000` |
| `VITE_APP_NAME` | Tên hiển thị của ứng dụng | `Smart Restaurant` |

## � API Endpoints

Ứng dụng sử dụng các API endpoints sau:

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `GET` | `/api/menu/categories` | Lấy danh sách danh mục |
| `GET` | `/api/menu/items` | Lấy danh sách món ăn |
| `GET` | `/api/menu/qr-verify` | Xác thực QR token |
| `POST` | `/api/order` | Tạo đơn hàng mới |
| `GET` | `/api/order/:id` | Lấy thông tin đơn hàng |

## �📄 License

MIT License - xem file [LICENSE](../../LICENSE) để biết thêm chi tiết.
