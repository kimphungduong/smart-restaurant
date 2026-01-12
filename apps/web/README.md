# 🍽️ SMART RESTAURANT - WEB FRONTEND APPLICATION

> **Module thuộc dự án Smart Restaurant Management System**
> Ứng dụng giao diện người dùng xây dựng bằng React + TypeScript + Vite

---

## 📑 MỤC LỤC

1. [Giới thiệu tổng quan](#1-giới-thiệu-tổng-quan)
2. [Yêu cầu hệ thống](#2-yêu-cầu-hệ-thống)
3. [Cài đặt và Khởi chạy](#3-cài-đặt-và-khởi-chạy)
4. [Cấu trúc thư mục chi tiết](#4-cấu-trúc-thư-mục-chi-tiết)
5. [Công nghệ sử dụng](#5-công-nghệ-sử-dụng)
6. [Kiến trúc ứng dụng](#6-kiến-trúc-ứng-dụng)
7. [Hệ thống Components](#7-hệ-thống-components)
8. [Quản lý State](#8-quản-lý-state)
9. [Routing và Navigation](#9-routing-và-navigation)
10. [API Integration](#10-api-integration)
11. [Tính năng chính](#11-tính-năng-chính)
12. [Hướng dẫn phát triển](#12-hướng-dẫn-phát-triển)
13. [Testing](#13-testing)
14. [Build và Deploy](#14-build-và-deploy)
15. [Troubleshooting](#15-troubleshooting)
16. [Đóng góp](#16-đóng-góp)

---

## 1. GIỚI THIỆU TỔNG QUAN

### 1.1 Mô tả dự án

Đây là module **Frontend** của hệ thống quản lý nhà hàng thông minh (Smart Restaurant Management System). Ứng dụng được phát triển với mục tiêu cung cấp giao diện người dùng hiện đại, thân thiện và đáp ứng cho cả khách hàng và nhân viên quản lý nhà hàng.

### 1.2 Các vai trò người dùng

| Vai trò | Mô tả | Quyền hạn |
|---------|-------|-----------|
| **Admin** | Quản trị viên hệ thống | Toàn quyền quản lý: Menu, Bàn, Nhân viên, Báo cáo |
| **Manager** | Quản lý nhà hàng | Quản lý đơn hàng, Theo dõi doanh thu, Quản lý nhân viên |
| **Staff** | Nhân viên phục vụ | Tiếp nhận đơn, Cập nhật trạng thái món |
| **Kitchen** | Nhân viên bếp | Xem và xử lý đơn hàng từ khách |
| **Customer** | Khách hàng | Xem menu, Đặt món, Thanh toán |

### 1.3 Điểm nổi bật của giao diện

- **Responsive Design**: Tương thích hoàn hảo trên mọi kích thước màn hình từ mobile đến desktop
- **Dark/Light Mode**: Hỗ trợ chế độ tối và sáng, tự động theo cài đặt hệ thống hoặc tùy chỉnh
- **Real-time Updates**: Cập nhật dữ liệu theo thời gian thực thông qua WebSocket
- **Progressive Web App**: Có thể cài đặt như ứng dụng native trên điện thoại
- **Accessibility**: Tuân thủ chuẩn WCAG 2.1 để hỗ trợ người khuyết tật

---

## 2. YÊU CẦU HỆ THỐNG

### 2.1 Môi trường phát triển

| Yêu cầu | Phiên bản tối thiểu | Khuyến nghị |
|---------|---------------------|-------------|
| **Node.js** | 18.x | 20.x hoặc mới hơn |
| **npm** | 9.x | 10.x hoặc mới hơn |
| **Trình duyệt** | Chrome 90+, Firefox 88+, Safari 14+ | Phiên bản mới nhất |
| **RAM** | 4GB | 8GB trở lên |
| **Dung lượng ổ đĩa** | 500MB | 1GB trở lên |

### 2.2 Trình duyệt hỗ trợ

- ✅ Google Chrome (phiên bản 90 trở lên)
- ✅ Mozilla Firefox (phiên bản 88 trở lên)
- ✅ Microsoft Edge (phiên bản 90 trở lên)
- ✅ Safari (phiên bản 14 trở lên)
- ✅ Opera (phiên bản 76 trở lên)
- ⚠️ Internet Explorer (KHÔNG hỗ trợ)

### 2.3 Thiết bị di động

- ✅ iOS Safari (iOS 14 trở lên)
- ✅ Android Chrome (Android 8.0 trở lên)
- ✅ Samsung Internet Browser
- ✅ Firefox Mobile

---

## 3. CÀI ĐẶT VÀ KHỞI CHẠY

### 3.1 Clone dự án

```bash
# Clone toàn bộ repository
git clone https://github.com/your-org/smart-restaurant.git

# Di chuyển vào thư mục web
cd smart-restaurant/apps/web
```

### 3.2 Cài đặt dependencies

```bash
# Sử dụng npm
npm install

# Hoặc sử dụng yarn
yarn install

# Hoặc sử dụng pnpm
pnpm install
```

### 3.3 Cấu hình biến môi trường

Tạo file `.env` từ file mẫu `.env.example`:

```bash
cp .env.example .env
```

Chỉnh sửa các biến môi trường trong file `.env`:

```env
# API Configuration
VITE_API_URL=http://localhost:3000/api

# WebSocket Configuration
VITE_SOCKET_URL=ws://localhost:3000

# Cloudinary Configuration (cho upload ảnh)
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Feature Flags
VITE_ENABLE_DARK_MODE=true
VITE_ENABLE_PWA=true
VITE_ENABLE_ANALYTICS=false

# Environment
VITE_ENV=development
```

### 3.4 Khởi chạy Development Server

```bash
# Khởi động server phát triển
npm run dev

# Server sẽ chạy tại: http://localhost:5173
```

### 3.5 Các lệnh npm thường dùng

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Khởi động development server với Hot Module Replacement |
| `npm run build` | Build ứng dụng cho production |
| `npm run preview` | Preview bản build production |
| `npm run lint:fix` | Kiểm tra và tự động sửa lỗi ESLint |
| `npm run format:fix` | Format code với Prettier |

---

## 4. CẤU TRÚC THƯ MỤC CHI TIẾT

```
apps/web/
├── 📁 public/                    # Static assets
│   └── favicon.ico               # Icon của ứng dụng
│
├── 📁 src/                       # Source code chính
│   │
│   ├── 📁 api/                   # API Layer
│   │   ├── auth.api.ts           # API xác thực người dùng
│   │   ├── order.api.ts          # API quản lý đơn hàng
│   │   ├── product.api.ts        # API quản lý sản phẩm/món ăn
│   │   ├── table.api.ts          # API quản lý bàn
│   │   ├── user.api.ts           # API quản lý người dùng
│   │   └── ...                   # Các API modules khác
│   │
│   ├── 📁 assets/                # Static assets (images, fonts)
│   │   └── images/               # Hình ảnh sử dụng trong app
│   │
│   ├── 📁 components/            # React Components
│   │   │
│   │   ├── 📁 ui/                # UI Components cơ bản (Shadcn/UI)
│   │   │   ├── button.tsx        # Component Button
│   │   │   ├── input.tsx         # Component Input
│   │   │   ├── dialog.tsx        # Component Dialog/Modal
│   │   │   ├── dropdown-menu.tsx # Component Dropdown
│   │   │   ├── select.tsx        # Component Select
│   │   │   ├── table.tsx         # Component Table
│   │   │   ├── tabs.tsx          # Component Tabs
│   │   │   ├── tooltip.tsx       # Component Tooltip
│   │   │   ├── avatar.tsx        # Component Avatar
│   │   │   ├── badge.tsx         # Component Badge
│   │   │   ├── card.tsx          # Component Card
│   │   │   ├── checkbox.tsx      # Component Checkbox
│   │   │   ├── label.tsx         # Component Label
│   │   │   ├── popover.tsx       # Component Popover
│   │   │   ├── scroll-area.tsx   # Component Scroll Area
│   │   │   ├── separator.tsx     # Component Separator
│   │   │   ├── switch.tsx        # Component Switch
│   │   │   ├── calendar.tsx      # Component Calendar
│   │   │   ├── sonner.tsx        # Toast notifications
│   │   │   └── ...               # Các UI components khác
│   │   │
│   │   ├── 📁 buttons/           # Custom Button Components
│   │   │   ├── primary-button.tsx
│   │   │   ├── secondary-button.tsx
│   │   │   ├── danger-button.tsx
│   │   │   ├── icon-button.tsx
│   │   │   └── ...
│   │   │
│   │   ├── 📁 forms/             # Form Components
│   │   │   ├── login-form.tsx    # Form đăng nhập
│   │   │   ├── register-form.tsx # Form đăng ký
│   │   │   ├── product-form.tsx  # Form thêm/sửa sản phẩm
│   │   │   ├── table-form.tsx    # Form thêm/sửa bàn
│   │   │   ├── order-form.tsx    # Form tạo đơn hàng
│   │   │   └── ...
│   │   │
│   │   ├── 📁 data-table/        # Data Table Components
│   │   │   ├── data-table.tsx    # Main data table component
│   │   │   ├── pagination.tsx    # Phân trang
│   │   │   ├── column-header.tsx # Header cột có thể sort
│   │   │   ├── toolbar.tsx       # Thanh công cụ bảng
│   │   │   ├── row-actions.tsx   # Actions cho mỗi dòng
│   │   │   └── ...
│   │   │
│   │   ├── 📁 metric-card/       # Dashboard Metric Cards
│   │   │   ├── revenue-card.tsx  # Card hiển thị doanh thu
│   │   │   ├── order-card.tsx    # Card hiển thị số đơn hàng
│   │   │   ├── customer-card.tsx # Card hiển thị số khách
│   │   │   └── ...
│   │   │
│   │   ├── 📁 modals/            # Modal/Dialog Components
│   │   │   ├── confirm-modal.tsx # Modal xác nhận
│   │   │   ├── delete-modal.tsx  # Modal xóa
│   │   │   └── ...
│   │   │
│   │   ├── 📁 drawers/           # Drawer Components
│   │   │   ├── cart-drawer.tsx   # Drawer giỏ hàng
│   │   │   └── ...
│   │   │
│   │   ├── 📁 icons/             # Custom Icon Components
│   │   │   ├── menu-icon.tsx
│   │   │   ├── order-icon.tsx
│   │   │   └── ...
│   │   │
│   │   ├── 📁 notification-bell/ # Notification Components
│   │   │   ├── notification-bell.tsx
│   │   │   └── notification-list.tsx
│   │   │
│   │   ├── card-title.tsx        # Title cho card
│   │   ├── cloudinary-upload.tsx # Upload ảnh lên Cloudinary
│   │   ├── command-search.tsx    # Tìm kiếm với command palette
│   │   ├── container.tsx         # Container wrapper
│   │   ├── divider.tsx           # Đường kẻ phân cách
│   │   ├── link-chip.tsx         # Chip có link
│   │   ├── loading-screen.tsx    # Màn hình loading
│   │   ├── logo.tsx              # Logo component
│   │   ├── mode-theme-toggle.tsx # Toggle dark/light mode
│   │   ├── page-header.tsx       # Header của page
│   │   ├── page.tsx              # Page wrapper
│   │   └── user-menu.tsx         # Menu người dùng
│   │
│   ├── 📁 guards/                # Route Guards
│   │   ├── auth-guard.tsx        # Guard kiểm tra đăng nhập
│   │   └── role-guard.tsx        # Guard kiểm tra quyền
│   │
│   ├── 📁 hooks/                 # Custom React Hooks
│   │   ├── use-auth.ts           # Hook quản lý xác thực
│   │   ├── use-cart.ts           # Hook quản lý giỏ hàng
│   │   ├── use-debounce.ts       # Hook debounce
│   │   ├── use-local-storage.ts  # Hook localStorage
│   │   ├── use-media-query.ts    # Hook responsive
│   │   ├── use-toast.ts          # Hook hiển thị toast
│   │   ├── use-socket.ts         # Hook WebSocket
│   │   └── ...
│   │
│   ├── 📁 layouts/               # Layout Components
│   │   ├── main-layout.tsx       # Layout chính với sidebar
│   │   ├── auth-layout.tsx       # Layout cho trang đăng nhập
│   │   ├── dashboard-layout.tsx  # Layout dashboard
│   │   ├── customer-layout.tsx   # Layout cho khách hàng
│   │   ├── sidebar.tsx           # Component Sidebar
│   │   └── navbar.tsx            # Component Navbar
│   │
│   ├── 📁 lib/                   # Utility Libraries
│   │   ├── utils.ts              # Utility functions
│   │   └── cn.ts                 # ClassName merge utility
│   │
│   ├── 📁 pages/                 # Page Components
│   │   │
│   │   ├── 📁 auth/              # Trang xác thực
│   │   │   ├── login.tsx         # Trang đăng nhập
│   │   │   ├── register.tsx      # Trang đăng ký
│   │   │   └── forgot-password.tsx
│   │   │
│   │   ├── 📁 dashboard/         # Trang Dashboard (Admin/Manager)
│   │   │   ├── index.tsx         # Trang chủ dashboard
│   │   │   ├── products/         # Quản lý sản phẩm
│   │   │   ├── orders/           # Quản lý đơn hàng
│   │   │   ├── tables/           # Quản lý bàn
│   │   │   ├── users/            # Quản lý người dùng
│   │   │   ├── categories/       # Quản lý danh mục
│   │   │   ├── reports/          # Báo cáo thống kê
│   │   │   ├── settings/         # Cài đặt hệ thống
│   │   │   └── ...
│   │   │
│   │   └── 📁 account/           # Trang tài khoản
│   │       ├── profile.tsx       # Thông tin cá nhân
│   │       ├── change-password.tsx
│   │       └── ...
│   │
│   ├── 📁 providers/             # React Context Providers
│   │   ├── auth-provider.tsx     # Provider xác thực
│   │   └── theme-provider.tsx    # Provider theme
│   │
│   ├── 📁 routes/                # Route Configuration
│   │   ├── index.tsx             # Main router
│   │   ├── auth-routes.tsx       # Routes cho auth
│   │   ├── dashboard-routes.tsx  # Routes cho dashboard
│   │   └── public-routes.tsx     # Routes công khai
│   │
│   ├── 📁 services/              # Service Layer
│   │   └── http.service.ts       # HTTP client với Axios
│   │
│   ├── 📁 types/                 # TypeScript Type Definitions
│   │   └── index.ts              # Export tất cả types
│   │
│   ├── 📁 utilities/             # Helper Functions
│   │   ├── format-currency.ts    # Format tiền tệ
│   │   ├── format-date.ts        # Format ngày tháng
│   │   ├── validation.ts         # Validation helpers
│   │   ├── storage.ts            # LocalStorage helpers
│   │   ├── constants.ts          # Hằng số
│   │   └── ...
│   │
│   ├── app.tsx                   # Root App Component
│   ├── main.tsx                  # Entry Point
│   ├── config.ts                 # App Configuration
│   ├── index.css                 # Global CSS Styles
│   └── vite-env.d.ts             # Vite Type Definitions
│
├── .env                          # Environment Variables
├── .env.example                  # Environment Variables Template
├── .gitignore                    # Git Ignore Rules
├── .prettierrc.mjs               # Prettier Configuration
├── components.json               # Shadcn/UI Configuration
├── Dockerfile                    # Docker Configuration
├── eslint.config.js              # ESLint Configuration
├── index.html                    # HTML Entry Point
├── package.json                  # NPM Dependencies
├── tsconfig.json                 # TypeScript Configuration
├── tsconfig.app.json             # TS Config cho App
├── tsconfig.node.json            # TS Config cho Node
├── vite.config.ts                # Vite Configuration
└── README.md                     # Tài liệu này
```

---

## 5. CÔNG NGHỆ SỬ DỤNG

### 5.1 Core Technologies

| Công nghệ | Phiên bản | Mục đích sử dụng |
|-----------|-----------|------------------|
| **React** | 19.2.0 | Thư viện UI chính |
| **TypeScript** | 5.9.3 | Type-safe JavaScript |
| **Vite** | 7.2.4 | Build tool và Dev server |
| **Tailwind CSS** | 4.1.17 | Utility-first CSS framework |

### 5.2 UI Components & Styling

| Thư viện | Phiên bản | Mục đích |
|----------|-----------|----------|
| **Radix UI** | Latest | Headless UI primitives |
| **Shadcn/UI** | - | Pre-built components dựa trên Radix |
| **Lucide React** | 0.554.0 | Icon library |
| **React Icons** | 5.5.0 | Additional icons |
| **Motion** | 12.23.25 | Animation library |
| **class-variance-authority** | 0.7.1 | Component variants |
| **clsx** | 2.1.1 | Conditional classNames |
| **tailwind-merge** | 3.4.0 | Merge Tailwind classes |
| **tw-animate-css** | 1.4.0 | Tailwind animations |

### 5.3 Form & Validation

| Thư viện | Phiên bản | Mục đích |
|----------|-----------|----------|
| **React Hook Form** | 7.69.0 | Form management |
| **@hookform/resolvers** | 5.2.2 | Form resolvers |
| **Zod** | 3.25.76 | Schema validation |

### 5.4 State Management & Data Fetching

| Thư viện | Phiên bản | Mục đích |
|----------|-----------|----------|
| **TanStack Query** | 5.90.12 | Server state management |
| **Axios** | 1.13.2 | HTTP client |

### 5.5 Routing & Navigation

| Thư viện | Phiên bản | Mục đích |
|----------|-----------|----------|
| **React Router DOM** | 7.10.0 | Client-side routing |

### 5.6 Utilities

| Thư viện | Phiên bản | Mục đích |
|----------|-----------|----------|
| **date-fns** | 4.1.0 | Date manipulation |
| **dayjs** | 1.11.19 | Date formatting |
| **qrcode** | 1.5.4 | QR Code generation |
| **react-qr-code** | 2.0.18 | QR Code React component |
| **react-to-print** | 3.2.0 | Print functionality |
| **sonner** | 2.0.7 | Toast notifications |
| **next-themes** | 0.4.6 | Theme management |
| **FingerprintJS** | 5.0.1 | Device fingerprinting |
| **React Day Picker** | 9.13.0 | Date picker component |

### 5.7 Development Tools

| Tool | Phiên bản | Mục đích |
|------|-----------|----------|
| **ESLint** | 9.39.1 | Code linting |
| **Prettier** | 3.4.2 | Code formatting |
| **TypeScript ESLint** | 8.46.4 | TypeScript linting |

---

## 6. KIẾN TRÚC ỨNG DỤNG

### 6.1 Tổng quan kiến trúc

```
┌─────────────────────────────────────────────────────────────────────┐
│                           PRESENTATION LAYER                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   Pages     │  │  Layouts    │  │ Components  │  │   Guards    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                           APPLICATION LAYER                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   Hooks     │  │  Providers  │  │   Routes    │  │  Utilities  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │     API     │  │  Services   │  │   Types     │  │   Config    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                           EXTERNAL SERVICES                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                  │
│  │  REST API   │  │  WebSocket  │  │  Cloudinary │                  │
│  └─────────────┘  └─────────────┘  └─────────────┘                  │
└─────────────────────────────────────────────────────────────────────┘
```

### 6.2 Luồng dữ liệu

```
User Action → Component → Hook/Action → API Call → Server
                                              ↓
UI Update ← Component ← State Update ← Response
```

### 6.3 Component Hierarchy

```
App
├── Providers (Theme, Auth, Query)
│   ├── Router
│   │   ├── Auth Layout
│   │   │   ├── Login Page
│   │   │   └── Register Page
│   │   │
│   │   ├── Dashboard Layout
│   │   │   ├── Sidebar
│   │   │   ├── Navbar
│   │   │   └── Main Content
│   │   │       ├── Dashboard Page
│   │   │       ├── Products Page
│   │   │       ├── Orders Page
│   │   │       ├── Tables Page
│   │   │       └── Settings Page
│   │   │
│   │   └── Customer Layout
│   │       ├── Menu Page
│   │       ├── Cart Page
│   │       └── Order Status Page
│   │
│   └── Toast Container (Sonner)
```

---

## 7. HỆ THỐNG COMPONENTS

### 7.1 Atomic Design Pattern

Dự án áp dụng **Atomic Design** để tổ chức components:

#### Atoms (Nguyên tử)
Các components cơ bản nhất, không chứa business logic:
- `Button`, `Input`, `Label`, `Badge`, `Avatar`
- `Checkbox`, `Switch`, `Radio`
- `Tooltip`, `Separator`

#### Molecules (Phân tử)
Kết hợp nhiều atoms lại với nhau:
- `FormField` (Label + Input + Error)
- `SearchInput` (Input + Icon)
- `UserAvatar` (Avatar + Name)
- `MetricCard` (Icon + Value + Label)

#### Organisms (Sinh vật)
Components phức tạp hơn với nhiều molecules:
- `DataTable` (Table + Pagination + Toolbar)
- `Sidebar` (Logo + Navigation + User Menu)
- `OrderCard` (Card + Items List + Actions)
- `ProductModal` (Modal + Form + ImageUpload)

#### Templates (Mẫu)
Layout structures:
- `DashboardLayout`
- `AuthLayout`
- `CustomerLayout`

#### Pages
Kết hợp tất cả lại thành trang hoàn chỉnh:
- `LoginPage`, `DashboardPage`, `ProductsPage`, etc.

### 7.2 UI Components (Shadcn/UI)

Danh sách các UI components có sẵn:

| Component | File | Mô tả |
|-----------|------|-------|
| `Avatar` | `ui/avatar.tsx` | Hiển thị ảnh đại diện người dùng |
| `Badge` | `ui/badge.tsx` | Nhãn trạng thái với nhiều variants |
| `Button` | `ui/button.tsx` | Nút bấm với nhiều styles |
| `Calendar` | `ui/calendar.tsx` | Component chọn ngày |
| `Card` | `ui/card.tsx` | Container với shadow và padding |
| `Checkbox` | `ui/checkbox.tsx` | Ô checkbox |
| `Dialog` | `ui/dialog.tsx` | Modal/Dialog popup |
| `Dropdown Menu` | `ui/dropdown-menu.tsx` | Menu dropdown |
| `Input` | `ui/input.tsx` | Ô nhập liệu |
| `Label` | `ui/label.tsx` | Label cho form fields |
| `Popover` | `ui/popover.tsx` | Floating content |
| `Radio Group` | `ui/radio-group.tsx` | Nhóm radio buttons |
| `Scroll Area` | `ui/scroll-area.tsx` | Vùng có scroll tùy chỉnh |
| `Select` | `ui/select.tsx` | Dropdown select |
| `Separator` | `ui/separator.tsx` | Đường kẻ phân cách |
| `Switch` | `ui/switch.tsx` | Toggle switch |
| `Table` | `ui/table.tsx` | Bảng dữ liệu |
| `Tabs` | `ui/tabs.tsx` | Tabs navigation |
| `Tooltip` | `ui/tooltip.tsx` | Tooltip hover |

### 7.3 Sử dụng Components

```tsx
// Import Button component
import { Button } from '@/components/ui/button';

// Sử dụng với các variants
<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Với sizes khác nhau
<Button size="default">Default</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon"><IconComponent /></Button>
```

---

## 8. QUẢN LÝ STATE

### 8.1 Server State với TanStack Query

```tsx
// Fetch data với useQuery
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/api/product.api';

function ProductsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  });

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorMessage error={error} />;

  return <ProductList products={data} />;
}
```

### 8.2 Mutations

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createProduct } from '@/api/product.api';

function CreateProductForm() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      // Invalidate và refetch
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Thêm món ăn thành công!');
    },
    onError: (error) => {
      toast.error('Có lỗi xảy ra: ' + error.message);
    },
  });

  const handleSubmit = (data) => {
    mutation.mutate(data);
  };

  return <Form onSubmit={handleSubmit} />;
}
```

### 8.3 Local State với useState

```tsx
import { useState } from 'react';

function SearchInput() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <Input
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Tìm kiếm..."
    />
  );
}
```

### 8.4 Context Providers

```tsx
// Auth Provider
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = async (credentials) => {
    // Login logic
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

---

## 9. ROUTING VÀ NAVIGATION

### 9.1 Route Configuration

```tsx
// routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'menu', element: <MenuPage /> },
    ],
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },
  {
    path: '/dashboard',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'products/create', element: <CreateProductPage /> },
      { path: 'products/:id', element: <EditProductPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'tables', element: <TablesPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);
```

### 9.2 Protected Routes

```tsx
// guards/auth-guard.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';

export function AuthGuard() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}
```

### 9.3 Role-based Access

```tsx
// guards/role-guard.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';

export function RoleGuard({ allowedRoles }) {
  const { user } = useAuth();

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
```

---

## 10. API INTEGRATION

### 10.1 HTTP Service Setup

```tsx
// services/http.service.ts
import axios from 'axios';

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Thêm token
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - Handle errors
httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Refresh token hoặc logout
    }
    return Promise.reject(error);
  }
);

export default httpClient;
```

### 10.2 API Modules

```tsx
// api/product.api.ts
import httpClient from '@/services/http.service';

export const productApi = {
  getAll: () => httpClient.get('/products'),
  getById: (id: string) => httpClient.get(`/products/${id}`),
  create: (data: CreateProductDto) => httpClient.post('/products', data),
  update: (id: string, data: UpdateProductDto) =>
    httpClient.put(`/products/${id}`, data),
  delete: (id: string) => httpClient.delete(`/products/${id}`),
};
```

### 10.3 Type-safe API Responses

```tsx
// types/api.types.ts
interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 11. TÍNH NĂNG CHÍNH

### 11.1 Xác thực người dùng (Authentication)

- ✅ Đăng nhập với Email/Password
- ✅ Đăng ký tài khoản mới
- ✅ Quên mật khẩu và đặt lại
- ✅ JWT Token với Refresh Token
- ✅ Phân quyền theo Role (RBAC)
- ✅ Bảo vệ routes theo quyền
- ✅ Auto logout khi hết hạn token

### 11.2 Quản lý Menu (Products)

- ✅ Danh sách sản phẩm với phân trang
- ✅ Tìm kiếm và lọc theo danh mục
- ✅ Thêm/Sửa/Xóa sản phẩm
- ✅ Upload hình ảnh lên Cloudinary
- ✅ Quản lý trạng thái (Có sẵn/Hết hàng)
- ✅ Quản lý giá và khuyến mãi

### 11.3 Quản lý Đơn hàng (Orders)

- ✅ Tạo đơn hàng mới
- ✅ Xem danh sách đơn hàng
- ✅ Cập nhật trạng thái đơn hàng
- ✅ Real-time notification khi có đơn mới
- ✅ In hóa đơn
- ✅ Lịch sử đơn hàng

### 11.4 Quản lý Bàn (Tables)

- ✅ Sơ đồ bàn trực quan
- ✅ Trạng thái bàn (Trống/Đang có khách/Đặt trước)
- ✅ QR Code cho từng bàn
- ✅ Thêm/Sửa/Xóa bàn
- ✅ Phân khu vực (VIP, Outdoor, Indoor)

### 11.5 Dashboard & Báo cáo

- ✅ Tổng quan doanh thu
- ✅ Biểu đồ doanh thu theo thời gian
- ✅ Top món ăn bán chạy
- ✅ Thống kê đơn hàng
- ✅ Export báo cáo CSV/PDF

### 11.6 Giao diện Khách hàng

- ✅ Quét QR để vào menu
- ✅ Xem menu theo danh mục
- ✅ Tìm kiếm món ăn
- ✅ Thêm món vào giỏ hàng
- ✅ Ghi chú đặc biệt cho món
- ✅ Gửi đơn hàng
- ✅ Theo dõi trạng thái đơn

### 11.7 Giao diện Nhà bếp

- ✅ Danh sách món cần làm
- ✅ Đánh dấu món đã hoàn thành
- ✅ Thông báo âm thanh đơn mới
- ✅ Ưu tiên món gấp
- ✅ Xem chi tiết ghi chú

---

## 12. HƯỚNG DẪN PHÁT TRIỂN

### 12.1 Code Style Guide

#### Naming Conventions

| Loại | Convention | Ví dụ |
|------|------------|-------|
| Components | PascalCase | `ProductCard.tsx` |
| Hooks | camelCase với prefix `use` | `useAuth.ts` |
| Utilities | camelCase | `formatCurrency.ts` |
| Constants | SCREAMING_SNAKE_CASE | `API_ENDPOINTS.ts` |
| Types/Interfaces | PascalCase | `Product`, `OrderStatus` |
| CSS Classes | kebab-case | `product-card` |

#### File Organization

```tsx
// Component file structure
import { useState, useEffect } from 'react';           // 1. React imports
import { useQuery } from '@tanstack/react-query';      // 2. Third-party imports
import { Button } from '@/components/ui/button';       // 3. Internal imports
import { formatCurrency } from '@/utilities/format';   // 4. Utilities
import type { Product } from '@/types';                // 5. Types

// Props interface
interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

// Component
export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  // Hooks
  const [quantity, setQuantity] = useState(1);

  // Handlers
  const handleAddToCart = () => {
    onAddToCart({ ...product, quantity });
  };

  // Render
  return (
    <div className="product-card">
      {/* JSX */}
    </div>
  );
}
```

### 12.2 Thêm Component mới

1. Tạo file trong thư mục phù hợp:
```bash
touch src/components/my-component.tsx
```

2. Viết component theo template:
```tsx
import { cn } from '@/lib/utils';

interface MyComponentProps {
  className?: string;
  children: React.ReactNode;
}

export function MyComponent({ className, children }: MyComponentProps) {
  return (
    <div className={cn('base-styles', className)}>
      {children}
    </div>
  );
}
```

### 12.3 Thêm API mới

1. Tạo file API:
```tsx
// api/new-feature.api.ts
import httpClient from '@/services/http.service';

export const newFeatureApi = {
  getAll: () => httpClient.get('/new-feature'),
  create: (data) => httpClient.post('/new-feature', data),
};
```

2. Sử dụng với React Query:
```tsx
const { data } = useQuery({
  queryKey: ['new-feature'],
  queryFn: newFeatureApi.getAll,
});
```

### 12.4 Thêm Route mới

```tsx
// routes/dashboard-routes.tsx
{
  path: 'new-feature',
  element: <NewFeaturePage />,
}
```

### 12.5 Environment Variables

Thêm biến mới:

1. Thêm vào `.env`:
```env
VITE_NEW_VARIABLE=value
```

2. Cập nhật `.env.example`:
```env
VITE_NEW_VARIABLE=
```

3. Sử dụng trong code:
```tsx
const value = import.meta.env.VITE_NEW_VARIABLE;
```

---

## 13. TESTING

### 13.1 Unit Testing

```tsx
// __tests__/components/button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button Component', () => {
  it('renders correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### 13.2 Integration Testing

```tsx
// __tests__/pages/login.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginPage } from '@/pages/auth/login';

describe('Login Page', () => {
  it('shows error on invalid credentials', async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'invalid@email.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpassword' },
    });
    fireEvent.click(screen.getByText('Đăng nhập'));

    await waitFor(() => {
      expect(screen.getByText('Sai thông tin đăng nhập')).toBeInTheDocument();
    });
  });
});
```

### 13.3 Chạy Tests

```bash
# Chạy tất cả tests
npm run test

# Chạy tests với coverage
npm run test:coverage

# Chạy tests trong watch mode
npm run test:watch
```

---

## 14. BUILD VÀ DEPLOY

### 14.1 Build Production

```bash
# Build ứng dụng
npm run build

# Output sẽ nằm trong thư mục dist/
```

### 14.2 Preview Build

```bash
# Preview bản build
npm run preview
```

### 14.3 Docker Deployment

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build Docker image
docker build -t smart-restaurant-web .

# Run container
docker run -p 3000:80 smart-restaurant-web
```

### 14.4 Vercel Deployment

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy production
vercel --prod
```

### 14.5 Netlify Deployment

File `netlify.toml` đã được cấu hình sẵn:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 15. TỐI ƯU HÓA HIỆU NĂNG (ADVANCED PERFORMANCE)

### 15.1 Code Splitting & Lazy Loading

Chúng tôi sử dụng `React.lazy()` và `Suspense` để chia nhỏ bundle size, giảm thời gian tải trang ban đầu.

```tsx
// Chỉ tải component Editor khi người dùng thực sự cần soạn thảo
const RichTextEditor = lazy(() => import('@/components/editor/rich-text-editor'));

function ProductForm() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <RichTextEditor />
    </Suspense>
  );
}
```

### 15.2 Memoization Strategy

Sử dụng `useMemo` và `useCallback` một cách chiến lược để tránh re-render không cần thiết, đặc biệt là trong các bảng dữ liệu lớn (`DataTable`).

### 15.3 Virtualization

Với danh sách đơn hàng lên tới hàng nghìn records, chúng tôi sử dụng `tanstack-virtual` để chỉ render các phần tử đang hiển thị trên màn hình.

### 15.4 Image Optimization

Tất cả hình ảnh được tự động convert sang định dạng WebP và resize phù hợp với kích thước màn hình thông qua Cloudinary.

---

## 16. BẢO MẬT FRONTEND (SECURITY BEST PRACTICES)

### 16.1 Content Security Policy (CSP)

Cấu hình Header CSP nghiêm ngặt để ngăn chặn XSS:
```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://trusted.cdn.com;
```

### 16.2 Ngăn chặn tấn công CSRF

Sử dụng `SameSite=Strict` cho cookies và Double Submit Cookie Pattern cho các request nhạy cảm.

### 16.3 Xử lý dữ liệu nhạy cảm

*   Không bao giờ lưu `Access Token` trong LocalStorage (Sử dụng HttpOnly Cookies hoặc Memory Variable).
*   Tự động logout khi phát hiện tab không hoạt động quá 30 phút (Idle Timeout).

---

## 17. TROUBLESHOOTING

### 15.1 Lỗi thường gặp

#### Lỗi khi cài đặt dependencies

```bash
# Xóa node_modules và package-lock.json
rm -rf node_modules package-lock.json

# Cài đặt lại
npm install
```

#### Lỗi TypeScript

```bash
# Kiểm tra lỗi TypeScript
npm run type-check

# Nếu cần, xóa cache
rm -rf node_modules/.cache
```

#### Lỗi ESLint

```bash
# Tự động fix lỗi
npm run lint:fix
```

#### Port đã được sử dụng

```bash
# Tìm process đang dùng port 5173
netstat -ano | findstr :5173

# Kill process (Windows)
taskkill /PID <PID> /F
```

### 15.2 Performance Issues

1. **Slow initial load**: Kiểm tra bundle size với `npx vite-bundle-visualizer`
2. **Memory leaks**: Đảm bảo cleanup useEffect và event listeners
3. **Re-render nhiều**: Sử dụng React DevTools Profiler

### 15.3 API Connection Issues

1. Kiểm tra `VITE_API_URL` trong `.env`
2. Kiểm tra CORS configuration ở Backend
3. Xem Network tab trong DevTools

---

## 16. ĐÓNG GÓP

### 16.1 Git Workflow

```bash
# 1. Tạo nhánh mới
git checkout -b feature/ten-tinh-nang

# 2. Commit changes (sử dụng Conventional Commits)
git commit -m "feat: thêm chức năng ABC"
git commit -m "fix: sửa lỗi XYZ"
git commit -m "docs: cập nhật README"

# 3. Push lên remote
git push origin feature/ten-tinh-nang

# 4. Tạo Pull Request
```

### 16.2 Commit Message Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:
- `feat`: Tính năng mới
- `fix`: Sửa lỗi
- `docs`: Thay đổi documentation
- `style`: Format code (không ảnh hưởng logic)
- `refactor`: Refactor code
- `test`: Thêm tests
- `chore`: Thay đổi build process hoặc tools

### 16.3 Pull Request Checklist

- [ ] Code đã được format (`npm run format:fix`)
- [ ] Không có lỗi lint (`npm run lint:fix`)
- [ ] TypeScript không có lỗi
- [ ] Đã test trên local
- [ ] Đã cập nhật documentation nếu cần

---

## 📞 HỖ TRỢ

Nếu gặp vấn đề trong quá trình phát triển, vui lòng:

1. Kiểm tra phần [Troubleshooting](#15-troubleshooting)
2. Tìm kiếm trong Issues của repository
3. Tạo Issue mới với mô tả chi tiết

---

## 📄 LICENSE

Dự án này được phát hành dưới giấy phép **MIT License**.

---


---

## 21. CHI TIẾT KIẾN TRÚC COMPONENT (ADVANCED COMPONENT PATTERNS)

Để đảm bảo khả năng bảo trì (Maintainability) và tái sử dụng (Reusability) cao, chúng tôi áp dụng chặt chẽ các pattern sau:

### 21.1 Compound Components Pattern
Thay vì truyền hàng tá props vào một component cha, chúng tôi sử dụng Compound Components để tăng tính linh hoạt.

**Ví dụ với `DataTable`:**
```tsx
// Anti-pattern
<DataTable data={users} columns={columns} pagination={true} search={true} filterStatus={true} />

// Best Practice (Compound Component)
<DataTable.Root data={users}>
  <DataTable.ControlBar>
    <SearchInput />
    <FilterDropdown />
  </DataTable.ControlBar>
  
  <DataTable.Content columns={columns} />
  
  <DataTable.Pagination />
</DataTable.Root>
```
Pattern này cho phép developer tùy biến vị trí thanh search hoặc pagination mà không cần sửa logic cốt lõi.

### 21.2 Render Props & Custom Hooks
Tách biệt logic (headless) khỏi giao diện (UI).

```tsx
// useSortableTable.ts (Headless Logic)
export function useSortableTable(data) {
  const [sortConfig, setSortConfig] = useState(null);
  
  const sortedData = useMemo(() => {
    // Sorting logic...
  }, [data, sortConfig]);

  return { sortedData, requestSort };
}

// UserTable.tsx (UI only)
function UserTable({ users }) {
  const { sortedData, requestSort } = useSortableTable(users);
  return (
    // ... Render UI
  );
}
```

---

## 22. QUẢN LÝ FORMS VÀ VALIDATION NÂNG CAO

Hệ thống form của Admin Dashboard cực kỳ phức tạp (Ví dụ: Form tạo món ăn với nhiều biến thể, topping, hình ảnh).

### 22.1 Kiến trúc Form
Sử dụng `react-hook-form` kết hợp với `zod` để tạo ra các form có hiệu năng cao (uncontrolled inputs) và type-safe.

**Quy tắc:**
1.  **Schema First:** Luôn định nghĩa Zod Schema trước khi code UI.
2.  **Controller Pattern:** Sử dụng `Controller` hoặc `useController` cho các component phức tạp như `Select`, `DatePicker`, `RichTextEditor`.

### 22.2 Xử lý Form Phụ thuộc (Dependent Fields)
Trường hợp: Khi chọn danh mục "Đồ uống" -> Hiển thị thêm trường "Độ ngọt", "Đá".

```tsx
const category = useWatch({ control, name: "categoryId" });

useEffect(() => {
  if (category === BEVERAGE_ID) {
    // Reset hoặc set default value cho các trường phụ thuộc
    setValue("sugarLevel", "100%");
  }
}, [category]);
```

---

## 23. ADVANCED STATE MANAGEMENT PATTERNS

### 23.1 Server State vs Client State
Chúng tôi phân biệt rạch ròi hai loại state này:

*   **Server State (90%):** Dữ liệu từ API (Danh sách món, User). Dùng **TanStack Query**.
    *   *Stale-while-revalidate:* Hiển thị data cũ ngay lập tức trong khi fetch data mới.
    *   *Optimistic Updates:* Cập nhật UI ngay khi bấm nút (Like/Delete) trước khi server phản hồi, tạo cảm giác "zero latency".
*   **Client State (10%):** Trạng thái UI thuần túy (Mở modal, Collapse sidebar). Dùng **Zustand** hoặc **Context**.

### 23.2 Query Key Factory
Để tránh việc phân tán string key khắp nơi (dễ gây lỗi typo khi invalidating queries), chúng tôi tập trung hóa quản lý Query Keys.

```ts
// query-keys.ts
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: string) => [...productKeys.lists(), { filters }] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
};

// Usage
useQuery({ queryKey: productKeys.detail(id), queryFn: ... })
queryClient.invalidateQueries({ queryKey: productKeys.lists() })
```

---

## 24. INTERNATIONALIZATION (I18N) STRATEGY

Dù hiện tại hệ thống tập trung vào thị trường Việt Nam, kiến trúc đã sẵn sàng cho đa ngôn ngữ (Tiếng Anh, Tiếng Trung, Tiếng Hàn) phục vụ khách du lịch.

*   Sử dụng `i18next` và `react-i18next`.
*   Tách biệt file ngôn ngữ theo namespace: `auth.json`, `product.json`, `common.json`.
*   Tự động phát hiện ngôn ngữ trình duyệt hoặc lưu preference của user vào LocalStorage.

---

## 🙏 CREDITS


Dự án được xây dựng với sự hỗ trợ của:

- [React](https://react.dev/) - UI Library
- [Vite](https://vitejs.dev/) - Build Tool
- [Tailwind CSS](https://tailwindcss.com/) - CSS Framework
- [Shadcn/UI](https://ui.shadcn.com/) - Component Library
- [Radix UI](https://www.radix-ui.com/) - Headless Components
- [TanStack Query](https://tanstack.com/query) - Data Fetching
- [React Router](https://reactrouter.com/) - Routing
- [Lucide Icons](https://lucide.dev/) - Icons

---

> **Lưu ý**: Tài liệu này được cập nhật lần cuối vào ngày **09/01/2026**.
> Vui lòng kiểm tra repository để có phiên bản mới nhất.

---

<div align="center">

**Made with ❤️ by Smart Restaurant Team**

</div>
