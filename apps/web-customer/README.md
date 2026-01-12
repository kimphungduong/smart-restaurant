# 🍽️ Smart Restaurant - Customer Web Application

<div align="center">

![Smart Restaurant Logo](https://img.shields.io/badge/Smart%20Restaurant-Customer%20App-orange?style=for-the-badge&logo=react)

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

**Ứng dụng web hiện đại dành cho khách hàng nhà hàng thông minh**

[Tính năng](#-tính-năng-chính) •
[Cài đặt](#-cài-đặt-và-chạy) •
[Cấu trúc](#-cấu-trúc-thư-mục) •
[API](#-api-documentation) •
[Contributing](#-contributing)

</div>

---

## 📋 Mục lục

1. [Giới thiệu](#-giới-thiệu)
2. [Tính năng chính](#-tính-năng-chính)
3. [Demo và Screenshots](#-demo-và-screenshots)
4. [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
5. [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
6. [Cài đặt và Chạy](#-cài-đặt-và-chạy)
7. [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
8. [Kiến trúc ứng dụng](#-kiến-trúc-ứng-dụng)
9. [State Management](#-state-management)
10. [Routing](#-routing)
11. [API Documentation](#-api-documentation)
12. [Components](#-components)
13. [Hooks](#-hooks)
14. [Testing](#-testing)
15. [Deployment](#-deployment)
16. [Performance Optimization](#-performance-optimization)
17. [Security](#-security)
18. [Troubleshooting](#-troubleshooting)
19. [Contributing](#-contributing)
20. [Changelog](#-changelog)
21. [License](#-license)

---

## 🌟 Giới thiệu

### Tổng quan

**Smart Restaurant Customer App** là một ứng dụng web Progressive Web App (PWA) được thiết kế để nâng cao trải nghiệm khách hàng tại nhà hàng. Ứng dụng cho phép khách hàng:

- Quét mã QR tại bàn để truy cập thực đơn số
- Duyệt và tìm kiếm món ăn một cách dễ dàng
- Đặt món trực tiếp từ điện thoại
- Theo dõi trạng thái đơn hàng real-time
- Thanh toán và xem hóa đơn

### Lý do phát triển

Trong bối cảnh chuyển đổi số của ngành F&B (Food & Beverage), việc số hóa trải nghiệm khách hàng trở nên cần thiết hơn bao giờ hết. Smart Restaurant Customer App được phát triển nhằm:

1. **Giảm thời gian chờ đợi** - Khách hàng có thể đặt món ngay khi ngồi vào bàn
2. **Nâng cao trải nghiệm** - Giao diện hiện đại, dễ sử dụng
3. **Giảm sai sót** - Đơn hàng được gửi trực tiếp đến bếp, tránh nhầm lẫn
4. **Tối ưu vận hành** - Giảm tải cho nhân viên phục vụ
5. **Thu thập dữ liệu** - Phân tích hành vi khách hàng để cải thiện dịch vụ

### Đối tượng sử dụng

| Đối tượng | Mô tả |
|-----------|-------|
| **Khách hàng** | Người dùng cuối truy cập thực đơn và đặt món |
| **Khách vãng lai** | Khách không cần đăng nhập, chỉ cần quét QR |
| **Khách đã đăng ký** | Khách có tài khoản, hưởng ưu đãi thành viên |

---

## ✨ Tính năng chính

### 1. 📱 Quét QR Code

Khách hàng quét mã QR tại bàn để:
- Xác định số bàn tự động
- Truy cập thực đơn ngay lập tức
- Không cần tải app, chỉ cần trình duyệt

```
Luồng hoạt động:
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│  Quét QR    │───>│  Xác thực    │───>│  Vào Menu   │
│  tại bàn    │    │  Token       │    │  số hóa     │
└─────────────┘    └──────────────┘    └─────────────┘
```

**Cách hoạt động:**
1. Mỗi bàn có một mã QR duy nhất
2. QR chứa URL với token xác thực
3. App xác thực token với server
4. Nếu hợp lệ, lưu session và hiển thị menu

### 2. 🍜 Xem thực đơn

**Các tính năng:**
- Duyệt theo danh mục (Món chính, Đồ uống, Tráng miệng...)
- Tìm kiếm theo tên món
- Lọc theo giá, đánh giá
- Xem món được đề xuất từ bếp trưởng
- Carousel món nổi bật

**Giao diện thực đơn:**
```
┌────────────────────────────────────┐
│  🔍 Tìm kiếm món ăn...            │
├────────────────────────────────────┤
│  [Tất cả] [Món chính] [Đồ uống]   │
├────────────────────────────────────┤
│  ┌──────┐  ┌──────┐  ┌──────┐     │
│  │ Món  │  │ Món  │  │ Món  │     │
│  │  1   │  │  2   │  │  3   │     │
│  │ 50k  │  │ 75k  │  │ 45k  │     │
│  └──────┘  └──────┘  └──────┘     │
└────────────────────────────────────┘
```

### 3. 📝 Chi tiết món ăn

Khi nhấn vào một món, khách hàng sẽ thấy:
- **Hình ảnh lớn** - Hiển thị đẹp mắt
- **Mô tả chi tiết** - Thành phần, cách chế biến
- **Giá** - Giá gốc và giá khuyến mãi (nếu có)
- **Tùy chọn** - Size, topping, độ cay...
- **Đánh giá** - Rating và reviews từ khách hàng khác
- **Ghi chú** - Khách có thể thêm yêu cầu đặc biệt

### 4. 🛒 Giỏ hàng

**Chức năng giỏ hàng:**

| Tính năng | Mô tả |
|-----------|-------|
| Thêm món | Thêm món với số lượng và tùy chọn |
| Sửa số lượng | Tăng/giảm số lượng hoặc xóa món |
| Ghi chú | Thêm ghi chú cho từng món |
| Tính tổng | Tự động tính tổng tiền |
| Áp dụng mã giảm giá | Nhập voucher nếu có |

**Cấu trúc giỏ hàng:**
```typescript
interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  modifiers: Modifier[];
  notes?: string;
}

interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  tableId: string;
}
```

### 5. 📤 Đặt món

Khi đặt món, hệ thống sẽ:
1. Validate giỏ hàng
2. Gửi request đến server
3. Server tạo order và gửi đến Kitchen Display
4. Thông báo realtime đến bếp
5. Trả về order ID cho client
6. Redirect đến trang theo dõi đơn hàng

### 6. 📊 Theo dõi đơn hàng

**Các trạng thái đơn hàng:**

| Trạng thái | Icon | Mô tả |
|------------|------|-------|
| `pending` | ⏳ | Đơn hàng đang chờ xác nhận |
| `accepted` | ✅ | Đã nhận đơn |
| `preparing` | 🔥 | Đang chế biến |
| `ready` | 🍽️ | Sẵn sàng phục vụ |
| `served` | ✨ | Đã phục vụ |
| `completed` | 🎉 | Hoàn tất |
| `cancelled` | ❌ | Đã hủy |

**Trạng thái từng món (Item Status):**

| Trạng thái | Icon | Mô tả |
|------------|------|-------|
| `queued` | ⏳ | Đang chờ |
| `cooking` | 🔥 | Đang nấu |
| `ready` | ✅ | Sẵn sàng |
| `served` | 🍽️ | Đã phục vụ |

### 7. 👤 Tài khoản người dùng

**Các chức năng tài khoản:**
- Đăng ký / Đăng nhập
- Chỉnh sửa thông tin cá nhân
- Upload avatar
- Quản lý số điện thoại
- Cài đặt sở thích ẩm thực
- Xem lịch sử đơn hàng
- Đăng xuất

### 8. 💳 Thanh toán

- Xem chi tiết hóa đơn
- Thuế và phí dịch vụ
- Tổng tiền thanh toán
- Gọi nhân viên để thanh toán

---

## 📸 Demo và Screenshots

### Trang chủ Menu
```
┌─────────────────────────────────────────┐
│  🍽️ Smart Restaurant                   │
│  ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯│
│  [🔍 Tìm kiếm món ăn...]               │
│                                         │
│  ──── Featured ────                     │
│  ╔═══════╗  ╔═══════╗  ╔═══════╗       │
│  ║  🍜   ║  ║  🍝   ║  ║  🍣   ║       │
│  ║ Phở   ║  ║ Pasta ║  ║ Sushi ║       │
│  ╚═══════╝  ╚═══════╝  ╚═══════╝       │
│                                         │
│  ──── Menu ────                         │
│  ┌───────────────────────────────┐     │
│  │ 🍲 Món chính                  │     │
│  │ 🥤 Đồ uống                    │     │
│  │ 🍰 Tráng miệng                │     │
│  └───────────────────────────────┘     │
│                                         │
│  ┌─────────┐  ┌─────────┐              │
│  │   🍜    │  │   🍝    │              │
│  │ Phở bò  │  │ Bún chả │              │
│  │ 75.000đ │  │ 65.000đ │              │
│  └─────────┘  └─────────┘              │
│                                         │
│         [🛒 Giỏ hàng (3)]              │
└─────────────────────────────────────────┘
```

### Trang Chi tiết món
```
┌─────────────────────────────────────────┐
│  ← Chi tiết món                         │
│  ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯│
│  ╔═══════════════════════════════════╗ │
│  ║                                   ║ │
│  ║         [Hình ảnh món]           ║ │
│  ║                                   ║ │
│  ╚═══════════════════════════════════╝ │
│                                         │
│  🍜 Phở Bò Tái Chín                    │
│  ★★★★☆ (4.5) - 128 đánh giá            │
│                                         │
│  💰 75.000đ                             │
│                                         │
│  📝 Mô tả:                              │
│  Phở bò với nước dùng đậm đà,          │
│  thịt bò tái mềm và chín vừa phải.     │
│                                         │
│  🔧 Tùy chọn:                           │
│  ○ Size nhỏ (-10.000đ)                 │
│  ● Size vừa                             │
│  ○ Size lớn (+15.000đ)                 │
│                                         │
│  📌 Ghi chú: [_______________]         │
│                                         │
│  [-] 1 [+]                              │
│                                         │
│  ╔═══════════════════════════════════╗ │
│  ║   🛒 Thêm vào giỏ - 75.000đ      ║ │
│  ╚═══════════════════════════════════╝ │
└─────────────────────────────────────────┘
```

### Trang Giỏ hàng
```
┌─────────────────────────────────────────┐
│  ← Giỏ hàng                             │
│  ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯│
│                                         │
│  ┌───────────────────────────────┐     │
│  │ 🍜 Phở Bò Tái Chín           │     │
│  │ Size: Vừa                     │     │
│  │ [-] 2 [+]                     │     │
│  │                    150.000đ   │     │
│  └───────────────────────────────┘     │
│                                         │
│  ┌───────────────────────────────┐     │
│  │ 🥤 Trà đào cam sả             │     │
│  │ Size: Lớn                     │     │
│  │ [-] 1 [+]                     │     │
│  │                     45.000đ   │     │
│  └───────────────────────────────┘     │
│                                         │
│  ──────────────────────────────────    │
│  Tạm tính:              195.000đ       │
│  Thuế (8%):              15.600đ       │
│  ──────────────────────────────────    │
│  Tổng cộng:             210.600đ       │
│                                         │
│  📌 Ghi chú đơn hàng:                   │
│  [_________________________________]   │
│                                         │
│  ╔═══════════════════════════════════╗ │
│  ║    🍽️ Đặt món - 210.600đ        ║ │
│  ╚═══════════════════════════════════╝ │
└─────────────────────────────────────────┘
```

### Trang Theo dõi đơn hàng
```
┌─────────────────────────────────────────┐
│  ← Đơn hàng của tôi                     │
│  ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯│
│                                         │
│  ── Đơn đang xử lý (1) ──              │
│                                         │
│  ┌───────────────────────────────┐     │
│  │ 🔥 Đơn hàng #2938      ĐANG NẤU│     │
│  │ 18:30 • Hôm nay                │     │
│  │ ─────────────────────────────  │     │
│  │ 1x Phở bò tái chín    🔥 Nấu  │     │
│  │ 2x Trà đào cam sả     ⏳ Chờ  │     │
│  │ ─────────────────────────────  │     │
│  │ Tổng:           🔶 340.000đ   │     │
│  └───────────────────────────────┘     │
│                                         │
│  ── Lịch sử (2) ──                     │
│                                         │
│  ┌───────────────────────────────┐     │
│  │ ✅ Đơn hàng #2045    HOÀN TẤT │     │
│  │ 12/10/2023                     │     │
│  │ 3 món - 420.000đ               │     │
│  └───────────────────────────────┘     │
│                                         │
│  ┌───────────────────────────────┐     │
│  │ ❌ Đơn hàng #1992     ĐÃ HỦY  │     │
│  │ 05/10/2023                     │     │
│  │ 1 món - 85.000đ               │     │
│  └───────────────────────────────┘     │
└─────────────────────────────────────────┘
```

---

## 🛠️ Công nghệ sử dụng

### Frontend Core

| Công nghệ | Phiên bản | Mô tả |
|-----------|-----------|-------|
| **React** | 18.2.0 | UI Library |
| **TypeScript** | 5.0+ | Type Safety |
| **Vite** | 5.0+ | Build Tool & Dev Server |
| **React Router** | 6.20+ | Client-side Routing |

### Styling

| Công nghệ | Phiên bản | Mô tả |
|-----------|-----------|-------|
| **Tailwind CSS** | 3.4+ | Utility-first CSS |
| **Tailwind Merge** | 2.0+ | Merge Tailwind classes |
| **Class Variance Authority** | 0.7+ | Component variants |

### State Management

| Công nghệ | Mô tả |
|-----------|-------|
| **React Context** | Global state (Cart, Auth, Table Session) |
| **useState/useReducer** | Local component state |
| **TanStack Query** | Server state management |

### Form & Validation

| Công nghệ | Phiên bản | Mô tả |
|-----------|-----------|-------|
| **Zod** | 3.22+ | Schema validation |
| **React Hook Form** | 7.48+ | Form handling |

### UI Components

| Công nghệ | Mô tả |
|-----------|-------|
| **Radix UI** | Headless UI primitives |
| **Sonner** | Toast notifications |
| **Material Symbols** | Icon library |

### HTTP & API

| Công nghệ | Mô tả |
|-----------|-------|
| **Axios** | HTTP client |
| **Socket.io Client** | WebSocket for real-time |

### Development Tools

| Công nghệ | Mô tả |
|-----------|-------|
| **ESLint** | Linting |
| **Prettier** | Code formatting |
| **TypeScript ESLint** | TS-specific linting |

---

## 💻 Yêu cầu hệ thống

### Môi trường phát triển

| Yêu cầu | Phiên bản tối thiểu |
|---------|---------------------|
| Node.js | >= 18.0.0 |
| npm | >= 9.0.0 |
| Git | >= 2.40 |

### Trình duyệt hỗ trợ

| Trình duyệt | Phiên bản tối thiểu |
|-------------|---------------------|
| Chrome | >= 90 |
| Firefox | >= 88 |
| Safari | >= 14 |
| Edge | >= 90 |
| Samsung Internet | >= 15 |

### Thiết bị hỗ trợ

- **Desktop**: Windows, macOS, Linux
- **Mobile**: iOS 14+, Android 10+
- **Tablet**: iPad OS 14+, Android Tablet 10+

---

## 🚀 Cài đặt và Chạy

### Bước 1: Clone Repository

```bash
# Clone từ GitHub
git clone https://github.com/mquangcao/smart-restaurant.git

# Di chuyển vào thư mục project
cd smart-restaurant
```

### Bước 2: Cài đặt Dependencies

```bash
# Cài đặt tất cả dependencies (root workspace)
npm install

# Hoặc cài đặt riêng cho web-customer
cd apps/web-customer
npm install
```

### Bước 3: Cấu hình Environment

Tạo file `.env` trong thư mục `apps/web-customer`:

```bash
# Copy từ file mẫu
cp .env.example .env
```

Nội dung file `.env`:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000

# App Configuration
VITE_APP_NAME=Smart Restaurant
VITE_APP_VERSION=1.0.0

# WebSocket Configuration
VITE_WS_URL=ws://localhost:3000

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true
```

### Bước 4: Chạy Development Server

```bash
# Từ thư mục apps/web-customer
npm run dev

# Hoặc từ root với workspace
npm run dev --workspace=apps/web-customer
```

### Bước 5: Truy cập ứng dụng

Mở trình duyệt và truy cập:
- **Development**: http://localhost:5173
- **Network**: http://[your-ip]:5173 (để test trên mobile)

### Build Production

```bash
# Build
npm run build

# Preview build
npm run preview

# Serve static files (production)
npx serve dist
```

### Linting & Formatting

```bash
# Chạy ESLint
npm run lint

# Fix linting issues
npm run lint:fix

# Format code với Prettier
npm run format
```

---

## 📁 Cấu trúc thư mục

```
apps/web-customer/
├── public/                     # Static assets
│   ├── favicon.ico            # App favicon
│   ├── manifest.json          # PWA manifest
│   └── icons/                 # App icons
│
├── src/
│   ├── api/                   # API layer
│   │   ├── axios.ts          # Axios instance & interceptors
│   │   ├── endpoints.ts      # API endpoint constants
│   │   └── entities/         # API response schemas (Zod)
│   │       ├── user.ts
│   │       ├── menu.ts
│   │       └── order.ts
│   │
│   ├── components/           # Shared components
│   │   ├── ui/              # Base UI components (Button, Input...)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   └── ...
│   │   ├── layout/          # Layout components
│   │   │   ├── header.tsx
│   │   │   ├── footer.tsx
│   │   │   └── ...
│   │   └── common/          # Common components
│   │       ├── loading.tsx
│   │       ├── error-boundary.tsx
│   │       └── ...
│   │
│   ├── features/            # Feature modules
│   │   └── customer/        # Customer features
│   │       ├── index.ts    # Feature exports
│   │       ├── paths.ts    # Route paths
│   │       │
│   │       ├── auth/       # Authentication
│   │       │   ├── pages/
│   │       │   │   ├── login/
│   │       │   │   └── register/
│   │       │   ├── components/
│   │       │   └── hooks/
│   │       │
│   │       ├── menu/       # Menu browsing
│   │       │   ├── pages/
│   │       │   │   ├── menu/         # Menu listing
│   │       │   │   ├── item-detail/  # Item detail
│   │       │   │   └── item-reviews/ # Reviews
│   │       │   ├── components/
│   │       │   │   ├── menu-header.tsx
│   │       │   │   ├── menu-grid.tsx
│   │       │   │   ├── category-tabs.tsx
│   │       │   │   └── featured-carousel.tsx
│   │       │   └── types/
│   │       │
│   │       ├── order/      # Order management
│   │       │   ├── pages/
│   │       │   │   ├── cart/
│   │       │   │   ├── checkout/
│   │       │   │   └── tracking/
│   │       │   ├── components/
│   │       │   └── hooks/
│   │       │
│   │       └── account/    # User account
│   │           ├── pages/
│   │           │   ├── overview/     # Account home
│   │           │   ├── profile/      # Edit profile
│   │           │   ├── orders/       # Order history
│   │           │   ├── transactions/ # Transaction history
│   │           │   └── language/     # Language settings
│   │           ├── components/
│   │           └── hooks/
│   │
│   ├── hooks/               # Global hooks
│   │   ├── index.ts        # Hook exports
│   │   ├── use-auth.ts     # Authentication hook
│   │   ├── use-debounce.ts # Debounce hook
│   │   └── api/            # API hooks
│   │       ├── me.ts       # User API hooks
│   │       └── ...
│   │
│   ├── providers/          # React Context Providers
│   │   ├── auth-context.tsx       # Authentication state
│   │   ├── cart-context.tsx       # Shopping cart state
│   │   ├── table-session-context.tsx # Table session
│   │   └── theme-context.tsx      # Theme (dark/light)
│   │
│   ├── services/           # External services
│   │   ├── api-client.ts  # Main API client
│   │   ├── storage.ts     # LocalStorage wrapper
│   │   └── analytics.ts   # Analytics service
│   │
│   ├── lib/               # Utility libraries
│   │   ├── utils.ts      # General utilities
│   │   ├── cn.ts         # classNames helper
│   │   └── format.ts     # Formatters (date, price)
│   │
│   ├── routes/           # Route configuration
│   │   ├── index.tsx    # Route definitions
│   │   ├── guards/      # Route guards
│   │   │   ├── auth-guard.tsx
│   │   │   └── guest-guard.tsx
│   │   └── layouts/     # Route layouts
│   │
│   ├── styles/          # Global styles
│   │   └── index.css   # Tailwind imports
│   │
│   ├── types/           # TypeScript types
│   │   ├── index.ts
│   │   └── global.d.ts
│   │
│   ├── app.tsx         # Root App component
│   ├── main.tsx        # Entry point
│   └── vite-env.d.ts   # Vite env types
│
├── .env                 # Environment variables
├── .env.example         # Env example file
├── .eslintrc.cjs       # ESLint config
├── .prettierrc         # Prettier config
├── index.html          # HTML entry
├── package.json        # Dependencies
├── postcss.config.js   # PostCSS config
├── tailwind.config.js  # Tailwind config
├── tsconfig.json       # TypeScript config
├── tsconfig.node.json  # TS config for Node
└── vite.config.ts      # Vite config
```

---

## 🏗️ Kiến trúc ứng dụng

### Tổng quan Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Presentation Layer                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Pages     │  │ Components  │  │   Layouts   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
├─────────────────────────────────────────────────────────────┤
│                        Application Layer                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Hooks     │  │  Providers  │  │   Routes    │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
├─────────────────────────────────────────────────────────────┤
│                        Domain Layer                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Types     │  │   Schemas   │  │   Utils     │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
├─────────────────────────────────────────────────────────────┤
│                        Infrastructure Layer                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ API Client  │  │  Storage    │  │  Analytics  │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

### Feature-based Structure

Mỗi feature được tổ chức theo cấu trúc:

```
feature/
├── pages/           # Page components
├── components/      # Feature-specific components
├── hooks/          # Feature-specific hooks
├── types/          # Feature-specific types
├── utils/          # Feature-specific utilities
└── index.ts        # Public exports
```

### Component Architecture

```
┌──────────────────────────────────────────┐
│              Page Component              │
│  ┌────────────────────────────────────┐ │
│  │         Layout Component           │ │
│  │  ┌──────────────────────────────┐ │ │
│  │  │     Feature Component        │ │ │
│  │  │  ┌────────────────────────┐ │ │ │
│  │  │  │    UI Component        │ │ │ │
│  │  │  └────────────────────────┘ │ │ │
│  │  └──────────────────────────────┘ │ │
│  └────────────────────────────────────┘ │
└──────────────────────────────────────────┘
```

---

## 🔄 State Management

### Context Providers

#### 1. AuthContext

Quản lý authentication state.

```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginDto) =&gt; Promise&lt;void&gt;;
  register: (data: RegisterDto) =&gt; Promise&lt;void&gt;;
  logout: (options?: LogoutOptions) =&gt; void;
  refreshUser: () =&gt; Promise&lt;void&gt;;
}
```

**Sử dụng:**

```tsx
import { useAuth } from '@/hooks';

function ProfilePage() {
  const { user, logout } = useAuth();
  
  return (
    &lt;div&gt;
      &lt;h1&gt;Xin chào, {user?.fullName}&lt;/h1&gt;
      &lt;button onClick={() =&gt; logout()}&gt;Đăng xuất&lt;/button&gt;
    &lt;/div&gt;
  );
}
```

#### 2. CartContext

Quản lý giỏ hàng.

```typescript
interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (item: AddItemDto) =&gt; void;
  removeItem: (itemId: string) =&gt; void;
  updateQuantity: (itemId: string, quantity: number) =&gt; void;
  clearCart: () =&gt; void;
}
```

**Sử dụng:**

```tsx
import { useCart } from '@/providers/cart-context';

function AddToCartButton({ item }) {
  const { addItem, totalItems } = useCart();
  
  return (
    &lt;button onClick={() =&gt; addItem(item)}&gt;
      Thêm vào giỏ ({totalItems})
    &lt;/button&gt;
  );
}
```

#### 3. TableSessionContext

Quản lý session bàn.

```typescript
interface TableSessionContextType {
  session: TableSession | null;
  isVerifying: boolean;
  verifyAndSetTableSession: (token: string) =&gt; Promise&lt;boolean&gt;;
  clearSession: () =&gt; void;
}
```

---

## 🛤️ Routing

### Route Configuration

```typescript
// routes/index.tsx
const routes = [
  // Public routes
  { path: '/customer/menu', element: &lt;MenuPage /&gt; },
  { path: '/customer/menu/:id', element: &lt;ItemDetailPage /&gt; },
  
  // Auth routes
  { path: '/auth/login', element: &lt;LoginPage /&gt; },
  { path: '/auth/register', element: &lt;RegisterPage /&gt; },
  
  // Protected routes (require auth)
  { 
    path: '/customer/account',
    element: &lt;AuthGuard&gt;&lt;AccountLayout /&gt;&lt;/AuthGuard&gt;,
    children: [
      { path: '', element: &lt;AccountOverview /&gt; },
      { path: 'profile', element: &lt;ProfilePage /&gt; },
      { path: 'orders', element: &lt;OrdersPage /&gt; },
    ]
  },
];
```

### Route Guards

```typescript
// AuthGuard - Require authentication
function AuthGuard({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return &lt;LoadingSpinner /&gt;;
  if (!isAuthenticated) return &lt;Navigate to="/auth/login" /&gt;;
  
  return children;
}

// GuestGuard - Only for guests
function GuestGuard({ children }) {
  const { isAuthenticated } = useAuth();
  
  if (isAuthenticated) return &lt;Navigate to="/customer/menu" /&gt;;
  
  return children;
}
```

### Path Constants

```typescript
// features/customer/paths.ts
export const paths = {
  menu: '/customer/menu',
  itemDetail: (id: string) =&gt; `/customer/menu/${id}`,
  
  order: {
    cart: '/customer/order/cart',
    checkout: '/customer/order/checkout',
    tracking: (id: string) =&gt; `/customer/order/${id}`,
  },
  
  account: {
    root: '/customer/account',
    profile: '/customer/account/profile',
    orders: '/customer/account/orders',
    transactions: '/customer/account/transactions',
    language: '/customer/account/language',
  },
  
  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },
};
```

---

## 📡 API Documentation

### Base Configuration

```typescript
// api/axios.ts
import axios from 'axios';

export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL + '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
client.interceptors.request.use((config) =&gt; {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - Handle errors
client.interceptors.response.use(
  (response) =&gt; response,
  async (error) =&gt; {
    if (error.response?.status === 401) {
      // Handle token refresh or logout
    }
    return Promise.reject(error);
  }
);
```

### API Endpoints

#### Authentication

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| `POST` | `/auth/register` | Đăng ký tài khoản | ❌ |
| `POST` | `/auth/login` | Đăng nhập | ❌ |
| `POST` | `/auth/refresh` | Refresh token | ✅ |
| `POST` | `/auth/logout` | Đăng xuất | ✅ |
| `GET` | `/me` | Lấy thông tin user | ✅ |
| `PUT` | `/me` | Cập nhật thông tin | ✅ |

#### Menu

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| `GET` | `/menu/categories` | Danh sách danh mục | ❌ |
| `GET` | `/menu/items` | Danh sách món ăn | ❌ |
| `GET` | `/menu/items/:id` | Chi tiết món ăn | ❌ |
| `GET` | `/menu/featured` | Món nổi bật | ❌ |
| `GET` | `/menu/qr-verify` | Xác thực QR token | ❌ |

#### Orders

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| `POST` | `/order` | Tạo đơn hàng | ❌ |
| `GET` | `/order/:id` | Chi tiết đơn hàng | ❌ |
| `GET` | `/customer/orders` | Lịch sử đơn hàng | ✅ |
| `GET` | `/customer/orders/active` | Đơn đang xử lý | ✅ |

### Response Format

```typescript
// Success response
{
  "statusCode": 200,
  "message": "Success",
  "data": { ... }
}

// Error response
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is required" }
  ]
}

// Pagination response
{
  "statusCode": 200,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

---

## 🧩 Components

### UI Components

#### Button

```tsx
import { Button } from '@/components/ui/button';

// Variants
&lt;Button variant="primary"&gt;Primary&lt;/Button&gt;
&lt;Button variant="secondary"&gt;Secondary&lt;/Button&gt;
&lt;Button variant="outline"&gt;Outline&lt;/Button&gt;
&lt;Button variant="ghost"&gt;Ghost&lt;/Button&gt;
&lt;Button variant="destructive"&gt;Delete&lt;/Button&gt;

// Sizes
&lt;Button size="sm"&gt;Small&lt;/Button&gt;
&lt;Button size="md"&gt;Medium&lt;/Button&gt;
&lt;Button size="lg"&gt;Large&lt;/Button&gt;

// States
&lt;Button disabled&gt;Disabled&lt;/Button&gt;
&lt;Button loading&gt;Loading&lt;/Button&gt;
```

#### Input

```tsx
import { Input } from '@/components/ui/input';

&lt;Input
  type="text"
  placeholder="Enter text..."
  value={value}
  onChange={(e) =&gt; setValue(e.target.value)}
/&gt;

// With icon
&lt;div className="relative"&gt;
  &lt;span className="absolute left-3 top-1/2 -translate-y-1/2"&gt;
    🔍
  &lt;/span&gt;
  &lt;Input className="pl-10" placeholder="Search..." /&gt;
&lt;/div&gt;
```

#### Select

```tsx
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

&lt;Select value={value} onValueChange={setValue}&gt;
  &lt;SelectTrigger&gt;
    &lt;SelectValue placeholder="Chọn..." /&gt;
  &lt;/SelectTrigger&gt;
  &lt;SelectContent&gt;
    &lt;SelectItem value="option1"&gt;Option 1&lt;/SelectItem&gt;
    &lt;SelectItem value="option2"&gt;Option 2&lt;/SelectItem&gt;
  &lt;/SelectContent&gt;
&lt;/Select&gt;
```

### Feature Components

#### MenuHeader

```tsx
import { MenuHeader } from '@/features/customer/menu/pages/menu/components/menu-header';

&lt;MenuHeader
  searchInput={searchInput}
  onSearchChange={setSearchInput}
  showSearch={true}
  showBack={false}
  title="Smart Restaurant"
/&gt;
```

#### CategoryTabs

```tsx
import { CategoryTabs } from '@/features/customer/menu/pages/menu/components/category-tabs';

&lt;CategoryTabs
  categories={categories}
  selectedCategoryId={selectedId}
  onCategoryChange={handleCategoryChange}
/&gt;
```

#### MenuGrid

```tsx
import { MenuGrid } from '@/features/customer/menu/pages/menu/components/menu-grid';

&lt;MenuGrid
  items={menuItems}
  loading={isLoading}
  loadingMore={isLoadingMore}
  hasMore={hasMore}
  onItemClick={handleItemClick}
  getItemImage={getItemImage}
/&gt;
```

---

## 🪝 Hooks

### useAuth

```typescript
const {
  user,           // Current user object
  isAuthenticated, // Boolean
  isLoading,      // Loading state
  login,          // Login function
  register,       // Register function
  logout,         // Logout function
  refreshUser,    // Refresh user data
} = useAuth();
```

### useCart

```typescript
const {
  items,          // Cart items array
  totalItems,     // Total item count
  subtotal,       // Subtotal amount
  addItem,        // Add item to cart
  removeItem,     // Remove item from cart
  updateQuantity, // Update item quantity
  clearCart,      // Clear all items
} = useCart();
```

### useTableSession

```typescript
const {
  session,                    // Current session
  isVerifying,               // Verification loading
  verifyAndSetTableSession,  // Verify QR token
  clearSession,              // Clear session
} = useTableSession();
```

### useDebounce

```typescript
const debouncedValue = useDebounce(value, 300);
```

### Custom API Hooks

```typescript
// useUpdateMe - Update user profile
const { mutate, isPending } = useUpdateMe({
  onSuccess: () =&gt; toast.success('Saved!'),
  onError: () =&gt; toast.error('Failed'),
});

mutate({ fullName: 'New Name', phone: '0123456789' });
```

---

## 🧪 Testing

### Unit Testing (Vitest)

```bash
# Run tests
npm run test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Component Testing

```tsx
// Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './button';

describe('Button', () =&gt; {
  it('renders correctly', () =&gt; {
    render(&lt;Button&gt;Click me&lt;/Button&gt;);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('handles click events', () =&gt; {
    const handleClick = vi.fn();
    render(&lt;Button onClick={handleClick}&gt;Click&lt;/Button&gt;);
    
    fireEvent.click(screen.getByText('Click'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disables when loading', () =&gt; {
    render(&lt;Button loading&gt;Loading&lt;/Button&gt;);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### E2E Testing (Playwright)

```typescript
// tests/menu.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Menu Page', () =&gt; {
  test.beforeEach(async ({ page }) =&gt; {
    await page.goto('/customer/menu');
  });

  test('displays menu items', async ({ page }) =&gt; {
    await expect(page.locator('[data-testid="menu-grid"]')).toBeVisible();
    await expect(page.locator('[data-testid="menu-item"]')).toHaveCount(8);
  });

  test('search functionality works', async ({ page }) =&gt; {
    await page.fill('[data-testid="search-input"]', 'Phở');
    await expect(page.locator('[data-testid="menu-item"]')).toContainText('Phở');
  });

  test('can add item to cart', async ({ page }) =&gt; {
    await page.click('[data-testid="menu-item"]:first-child');
    await page.click('[data-testid="add-to-cart"]');
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');
  });
});
```

---

## 🚀 Deployment

### Build for Production

```bash
# Build
npm run build

# Output directory: dist/
```

### Environment Variables

| Variable | Production Value |
|----------|------------------|
| `VITE_API_BASE_URL` | `https://api.your-domain.com` |
| `VITE_WS_URL` | `wss://api.your-domain.com` |
| `VITE_ENABLE_ANALYTICS` | `true` |
| `VITE_ENABLE_DEBUG` | `false` |

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy to Netlify

```toml
# netlify.toml
[build]
  publish = "apps/web-customer/dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/apps/web-customer/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  web-customer:
    build:
      context: .
      dockerfile: apps/web-customer/Dockerfile
    ports:
      - "3001:80"
    environment:
      - VITE_API_BASE_URL=http://api:3000
```

---

## ⚡ Performance Optimization

### Code Splitting

```typescript
// Lazy load pages
const MenuPage = lazy(() =&gt; import('./features/customer/menu/pages/menu'));
const ProfilePage = lazy(() =&gt; import('./features/customer/account/pages/profile'));

// Use with Suspense
&lt;Suspense fallback={&lt;LoadingSpinner /&gt;}&gt;
  &lt;MenuPage /&gt;
&lt;/Suspense&gt;
```

### Image Optimization

```tsx
// Use lazy loading
&lt;img
  src={imageUrl}
  alt="Menu item"
  loading="lazy"
  decoding="async"
/&gt;

// Use responsive images
&lt;img
  src={imageUrl}
  srcSet={`
    ${smallUrl} 400w,
    ${mediumUrl} 800w,
    ${largeUrl} 1200w
  `}
  sizes="(max-width: 640px) 400px, (max-width: 1024px) 800px, 1200px"
/&gt;
```

### Memoization

```tsx
// Memoize expensive computations
const sortedItems = useMemo(() =&gt; {
  return items.sort((a, b) =&gt; a.price - b.price);
}, [items]);

// Memoize callbacks
const handleClick = useCallback((id: string) =&gt; {
  navigate(`/item/${id}`);
}, [navigate]);

// Memoize components
const MemoizedCard = memo(MenuItemCard);
```

### Bundle Analysis

```bash
# Analyze bundle size
npm run build -- --mode production
npx vite-bundle-visualizer
```

---

## 🔒 Security

### Authentication

- JWT tokens stored in localStorage
- Access token expires in 15 minutes
- Refresh token expires in 7 days
- Automatic token refresh on 401 response

### Input Validation

- All inputs validated with Zod schemas
- Server-side validation as primary
- Client-side validation for UX

### XSS Prevention

- React automatically escapes output
- Use `dangerouslySetInnerHTML` carefully
- Sanitize user-generated content

### HTTPS

- Always use HTTPS in production
- Set secure cookie flags

---

## 18. CHI TIẾT VỀ PWA (PROGRESSIVE WEB APP)

### 18.1 Service Workers & Offline Mode

Ứng dụng sử dụng `vite-plugin-pwa` để đăng ký Service Worker:
*   **Cache First Strategy:** Áp dụng cho hình ảnh, font chữ và các tài nguyên tĩnh.
*   **Network First Strategy:** Áp dụng cho API lấy dữ liệu menu để đảm bảo khách luôn thấy giá mới nhất.
*   **Offline Fallback:** Hiển thị trang "Mất kết nối" thân thiện khi khách hàng bị rớt mạng.

### 18.2 Installability (Cài đặt trên thiết bị)

Khách hàng có thể đưa ứng dụng ra màn hình chính (Add to Home Screen) mà không cần tải từ App Store/CH Play.
*   **Web App Manifest:** Cấu hình đầy đủ tên, icon, theme_color.
*   **iOS Support:** Thêm các thẻ meta `apple-mobile-web-app-capable` để ẩn thanh địa chỉ Safari, tạo trải nghiệm như Native App.

---

## 19. CHIẾN LƯỢC TỐI ƯU TRẢI NGHIỆM MOBILE (MOBILE-FIRST UX)

### 19.1 Touch Targets (Vùng chạm)

Mọi nút bấm (Button, Icon) đều có kích thước tối thiểu **44x44px** để đảm bảo dễ dàng thao tác bằng ngón tay cái.

### 19.2 Bottom Navigation

Các thao tác chính (Menu, Giỏ hàng, Tài khoản) được đặt ở thanh điều hướng dưới cùng (Bottom Bar), giúp người dùng dễ dàng với tới khi cầm điện thoại bằng một tay.

### 19.3 Haptic Feedback (Rung phản hồi)

Sử dụng `navigator.vibrate()` (trên Android) để tạo rung nhẹ khi khách hàng thêm món vào giỏ hoặc thanh toán thành công, tăng cảm giác tương tác thực tế.

---

## 20. TROUBLESHOOTING

### Common Issues

#### 1. "Module not found" Error

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 2. CORS Errors

```bash
# Ensure API allows your origin
# In backend, add CORS config:
# origin: ['http://localhost:5173']
```

#### 3. Build Fails

```bash
# Check TypeScript errors
npm run type-check

# Check linting errors
npm run lint
```

#### 4. Blank Page After Deploy

```bash
# Check if SPA routing is configured
# For Nginx:
location / {
  try_files $uri $uri/ /index.html;
}
```

### Debug Mode

```typescript
// Enable debug mode in development
if (import.meta.env.DEV) {
  console.log('Debug info:', data);
}
```

---

## 🤝 Contributing

### Development Workflow

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Commit Convention

```
type(scope): message

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation
- style: Formatting
- refactor: Code restructuring
- test: Add tests
- chore: Maintenance

Examples:
- feat(menu): add search functionality
- fix(cart): correct total calculation
- docs(readme): update installation guide
```

### Code Style

- Follow ESLint rules
- Use Prettier for formatting
- Write TypeScript (avoid `any`)
- Add comments for complex logic

---

## 📝 Changelog

### [1.0.0] - 2024-01-10

#### Added
- Initial release
- Menu browsing with categories
- Search and filter functionality
- Shopping cart
- Order placement
- Order tracking with item status
- User authentication
- Profile management with avatar upload
- Order history

#### Changed
- N/A

#### Fixed
- N/A

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](../../LICENSE) file for details.

```
MIT License

Copyright (c) 2024 Smart Restaurant

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---


---

## 21. CHI TIẾT UX/UI MOBILE (MOBILE-FIRST DEEP DIVE)

### 21.1 Thumb Zone Optimization
Giao diện được thiết kế dựa trên nghiên cứu về vùng ngón tay cái:

*   **Green Zone (Dễ với tới):** Nút "Thêm vào giỏ", "Thanh toán", Navigation Bar.
*   **Yellow Zone (Vươn nhẹ):** Danh sách món ăn, Tab Categories.
*   **Red Zone (Khó với):** Nút "Back" (Góc trên trái) - Chúng tôi hỗ trợ vuốt trái để back (Swipe to Back).

### 21.2 Skeleton Loading & Perceived Performance
Để tạo cảm giác ứng dụng phản hồi tức thì ngay cả khi mạng chậm (3G):
*   Hiển thị Skeleton (khung xương) của thẻ món ăn ngay lập tức thay vì spinner xoay tròn.
*   Header và Navigation Bar luôn hiển thị trước.

### 21.3 Gestures (Cử chỉ)
*   **Swipe to Delete:** Vuốt món ăn trong giỏ hàng sang trái để xóa.
*   **Pull to Refresh:** Kéo xuống để cập nhật trạng thái đơn hàng.

---

## 22. CHIẾN LƯỢC SEO & OPEN GRAPH

Dù là Web App, chúng tôi tối ưu hóa để chia sẻ trên mạng xã hội (Facebook/Zalo) trông hấp dẫn.

### 22.1 Meta Tags động
Mỗi trang chi tiết món ăn đều có meta tags riêng biệt:
```html
<meta property="og:title" content="Phở Bò Tái Chín - Smart Restaurant" />
<meta property="og:description" content="Nước dùng đậm đà, bò tươi mỗi ngày. Chỉ 50k!" />
<meta property="og:image" content="https://res.cloudinary.com/.../pho-bo.jpg" />
```

### 22.2 Structured Data (Schema.org)
Nhúng JSON-LD để Google hiển thị Rich Snippets (Giá, Rating) trực tiếp trên kết quả tìm kiếm.

```json
{
  "@context": "https://schema.org/",
  "@type": "Menu",
  "name": "Smart Restaurant Menu",
  "hasMenuSection": [...]
}
```

---

## 23. CƠ CHẾ OFFLINE (OFFLINE INTERNALS)

### 23.1 Sync Queue Pattern
Khi khách hàng đặt món lúc mất mạng:
1.  Request đặt món được lưu vào `IndexedDB` với trạng thái `PENDING_SYNC`.
2.  Service Worker lắng nghe sự kiện `sync` (Background Sync API).
3.  Khi có mạng lại, Service Worker tự động gửi request lên Server.
4.  Cập nhật UI thông báo "Đã gửi đơn hàng".

### 23.2 Cache Strategy Chi tiết
*   **Stale-while-revalidate:** Cho file JS/CSS. Dùng bản cache cũ trong khi tải bản mới ngầm.
*   **Cache-first:** Cho hình ảnh món ăn (Images). Hình ảnh ít thay đổi nên ưu tiên cache.
*   **Network-only:** Cho API `/checkout` và `/payment` để đảm bảo không sai lệch tiền nong.

---

## 🙏 ACKNOWLEDGMENTS


- [React](https://reactjs.org/) - UI Library
- [Vite](https://vitejs.dev/) - Build Tool
- [Tailwind CSS](https://tailwindcss.com/) - CSS Framework
- [Radix UI](https://www.radix-ui.com/) - Headless Components
- [TanStack Query](https://tanstack.com/query) - Data Fetching
- [Zod](https://zod.dev/) - Schema Validation

---

## 📧 Contact

- **Author**: Smart Restaurant Team
- **Email**: support@smart-restaurant.com
- **Website**: https://smart-restaurant.com
- **GitHub**: https://github.com/mquangcao/smart-restaurant

---

**Made with ❤️ by Smart Restaurant Team**

