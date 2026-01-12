# 🚀 Smart Restaurant API Service

> **Backend Core Service cho hệ thống Smart Restaurant Management System**
>
> Phiên bản: `1.0.0`
>
> Xây dựng trên nền tảng **NestJS**, **Prisma ORM**, **PostgreSQL** và **Redis**.
> API này đóng vai trò là xương sống xử lý toàn bộ nghiệp vụ của hệ thống nhà hàng thông minh.

<div align="center">

![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

## 📑 MỤC LỤC CHI TIẾT

1.  [Giới thiệu & Tầm nhìn](#-giới-thiệu--tầm-nhìn)
2.  [Kiến trúc hệ thống (System Architecture)](#-kiến-trúc-hệ-thống)
3.  [Cấu trúc dự án (Project Structure)](#-cấu-trúc-dự-án)
4.  [Quy trình Authentication & Authorization](#-quy-trình-authentication--authorization)
5.  [Cơ sở dữ liệu (Database Schema)](#-cơ-sở-dữ-liệu)
6.  [WebSockets & Real-time Events](#-websockets--real-time-events)
7.  [API Documentation (Endpoints)](#-api-documentation)
8.  [Hướng dẫn Cài đặt & Phát triển](#-hướng-dẫn-cài-đặt--phát-triển)
9.  [Cấu hình Biến môi trường (.env)](#-cấu-hình-biến-môi-trường)
10. [Quy chuẩn Coding (Coding Standards)](#-quy-chuẩn-coding)
11. [Xử lý lỗi (Error Handling)](#-xử-lý-lỗi)
12. [Testing & QA](#-testing--qa)
13. [Deployment (Triển khai)](#-deployment)
14. [FAQ & Troubleshooting](#-faq--troubleshooting)

---

## 🌟 Giới thiệu & Tầm nhìn

Service API này không chỉ đơn thuần là một CRUD backend. Nó được thiết kế để xử lý các nghiệp vụ phức tạp của một nhà hàng bận rộn với hàng nghìn đơn hàng mỗi ngày.

### Tính năng cốt lõi:
*   **Quản lý Đặt món đồng thời:** Xử lý hàng trăm request đặt món cùng lúc mà không bị Race Condition nhờ cơ chế Transaction của PostgreSQL.
*   **Điều phối Bếp thông minh:** Tự động phân loại đơn hàng vào các khu vực bếp (Bếp nóng, Quầy bar) dựa trên danh mục món ăn.
*   **Báo cáo Real-time:** Tổng hợp doanh thu và hiệu suất nhân viên theo thời gian thực để Quản lý ra quyết định tức thì.

---

## 🏗 Kiến trúc hệ thống

Chúng tôi áp dụng kiến trúc **Modular Monolith** nhằm cân bằng giữa sự đơn giản trong phát triển và khả năng mở rộng trong tương lai.

### Thiết kế theo Layer:

```mermaid
graph TD
    Request[HTTP Request / WebSocket] --> Guard[Guards (Auth/Role)]
    Guard --> Interceptor[Interceptors (Logging/Transform)]
    Interceptor --> Pipe[Pipes (Validation)]
    Pipe --> Controller[Controllers (Routing)]
    Controller --> Service[Services (Business Logic)]
    Service --> Repository[Repositories / Prisma]
    Repository --> DB[(PostgreSQL)]
    Service -.-> Redis[(Redis Cache)]
    Service -.-> EventBus[Event Emitter]
```

1.  **Controller Layer:** Chỉ chịu trách nhiệm nhận request, validation sơ bộ và trả response. Tuyệt đối không chứa logic nghiệp vụ.
2.  **Service Layer:** Chứa toàn bộ logic nghiệp vụ (tính toán tiền, kiểm tra tồn kho, xử lý thanh toán).
3.  **Data Access Layer (Prisma):** Tương tác trực tiếp với Database, đảm bảo Type-safety.

---

## 📂 Cấu trúc dự án

Dự án tuân thủ cấu trúc của NestJS nhưng được tùy biến để phù hợp với quy mô lớn:

```bash
apps/api/src/
├── common/                  # Các thành phần dùng chung toàn dự án
│   ├── decorators/          # Custom decorators (@CurrentUser, @Roles)
│   ├── filters/             # Global Exception Filters
│   ├── guards/              # Auth & Role Guards
│   ├── interceptors/        # Response Transform, Timeout, Logging
│   ├── interfaces/          # Shared Types/Interfaces
│   └── utils/               # Helper functions (Hashing, Formatting)
│
├── config/                  # Quản lý cấu hình (ConfigService)
│   ├── app.config.ts
│   ├── db.config.ts
│   └── redis.config.ts
│
├── database/                # Database module
│   ├── prisma.service.ts    # Prisma Client Instance
│   └── seeds/               # Seed data scripts
│
├── modules/                 # Feature Modules (Domain Driven)
│   ├── auth/                # Xác thực (Login, JWT, Refresh Token)
│   ├── users/               # Quản lý người dùng & phân quyền
│   ├── menu/                # Quản lý món ăn, danh mục, topping
│   ├── orders/              # Xử lý đơn hàng (Core Business)
│   ├── tables/              # Quản lý bàn ăn & QR Code
│   ├── payment/             # Tích hợp cổng thanh toán
│   ├── upload/              # Upload file (Cloudinary/S3)
│   └── events/              # WebSocket Gateway (Socket.io)
│
├── main.ts                  # Entry Point & Bootstrap
└── app.module.ts            # Root Module import các modules khác
```

---

## 🔐 Quy trình Authentication & Authorization

Hệ thống sử dụng cơ chế **Dual Tokens** (Access Token & Refresh Token) để bảo mật phiên làm việc.

### Luồng Đăng nhập (Login Flow):

1.  User gửi `email` + `password`.
2.  Server kiểm tra DB. Nếu đúng -> Tạo cặp Access Token (15p) và Refresh Token (7 ngày).
3.  Lưu Refresh Token (đã hash) vào DB để quản lý phiên (Revoke khi cần).
4.  Trả về Tokens cho Client.

### Luồng Refresh Token:

1.  Khi Access Token hết hạn, Client nhận lỗi `401 Unauthorized`.
2.  Client gọi API `/auth/refresh` kèm Refresh Token.
3.  Server kiểm tra tính hợp lệ và đối chiếu với DB.
4.  Nếu hợp lệ -> Cấp Access Token mới.

### Phân quyền (RBAC):

Sử dụng Decorator `@Roles()` để bảo vệ Endpoint:

```typescript
@Post('create')
@Roles(Role.ADMIN, Role.MANAGER) // Chỉ Admin hoặc Manage mới được tạo món
@UseGuards(JwtAuthGuard, RolesGuard)
createProduct(@Body() dto: CreateProductDto) {
  // ...
}
```

---

## 🗄 Cơ sở dữ liệu

Hệ thống sử dụng **PostgreSQL** làm cơ sở dữ liệu chính.
Các bảng quan trọng:

*   **PaymentTransaction**: Lưu lịch sử giao dịch VNPAY/ZaloPay.
*   **OrderLogs**: Lưu vết mọi thay đổi trạng thái đơn hàng (Ai đổi? Lúc nào? Từ trạng thái nào sang trạng thái nào?).
*   **TableTokens**: Token xoay vòng cho mã QR bàn ăn, tăng cường bảo mật (QR thay đổi mỗi ngày).

---

## 📡 WebSockets & Real-time Events

Hệ thống sử dụng `Socket.io` namespace `/events`.

| Sự kiện (Event Name) | Chiều (Direction) | Payload | Mô tả |
| :--- | :--- | :--- | :--- |
| `join_table` | Client -> Server | `{ tableId }` | Khách tham gia vào "room" của bàn ăn |
| `join_kitchen` | Client -> Server | `{}` | Đầu bếp tham gia vào "room" nhà bếp |
| `order:created` | Server -> Kitchen | `{ orderId, items }` | Báo bếp có đơn mới |
| `order:status_update` | Server -> Customer | `{ status, itemId }` | Báo khách món đang nấu/đã xong |
| `staff:call` | Client -> Server | `{ tableId, type }` | Khách gọi nhân viên (Lấy nước/Tính tiền) |

---

## 🔌 API Documentation

### Auth Module

*   `POST /auth/register`: Đăng ký tài khoản (User mới).
*   `POST /auth/login`: Đăng nhập hệ thống.
*   `POST /auth/logout`: Đăng xuất (Xóa Refresh Token).
*   `POST /auth/refresh`: Lấy Access Token mới.

### Menu Module

*   `GET /menu`: Lấy danh sách thực đơn (Public).
*   `GET /menu/:id`: Lấy chi tiết món ăn.
*   `POST /menu`: Thêm món mới (Admin).
*   `PATCH /menu/:id`: Cập nhật món (Giá, Trạng thái).
*   `DELETE /menu/:id`: Xóa/Ẩn món.

### Order Module

*   `POST /orders`: Tạo đơn hàng mới.
*   `GET /orders`: Lấy danh sách đơn hàng (Filter theo status, date).
*   `PATCH /orders/:id/status`: Cập nhật trạng thái đơn (PENDING -> CONFIRMED -> COMPLETED).
*   `POST /orders/:id/rate`: Đánh giá đơn hàng.

---

## 🛠 Hướng dẫn Cài đặt & Phát triển

### 1. Chuẩn bị môi trường

*   Cài đặt Node.js (v18 trở lên).
*   Cài đặt Docker Desktop (để chạy Postgres & Redis).

### 2. Khởi tạo Database với Docker

```bash
# Tại thư mục gốc dự án
docker-compose up -d postgres redis
```

### 3. Cài đặt Dependencies

```bash
cd apps/api
npm install
```

### 4. Setup Prisma

```bash
# Tạo file .env (xem phần Cấu hình bên dưới)
cp .env.example .env

# Đồng bộ Schema với Database
npx prisma db push

# (Tùy chọn) Xem quản lý DB trên UI
npx prisma studio
```

### 5. Chạy Server

```bash
# Chạy chế độ Development (Hot Reload)
npm run dev

# Chạy chế độ Debug
npm run start:debug
```

---

## ⚙️ Cấu hình Biến môi trường

Danh sách đầy đủ các biến cần thiết trong `.env`:

```env
# --- SERVER CONFIG ---
PORT=3000
NODE_ENV=development # development | production | test
API_PREFIX=api

# --- DATABASE CONFIG ---
# Format: postgresql://USER:PASSWORD@HOST:PORT/DB_NAME?schema=public
DATABASE_URL="postgresql://postgres:password@localhost:5432/smart_restaurant?schema=public"

# --- REDIS CONFIG ---
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# --- JWT AUTHENTICATION ---
# Sinh ngẫu nhiên bằng lệnh: openssl rand -base64 32
JWT_SECRET="super_secure_secret_key_change_me_in_prod"
JWT_EXPIRATION="15m"
JWT_REFRESH_SECRET="super_secure_refresh_secret_change_me"
JWT_REFRESH_EXPIRATION="7d"

# --- CLOUDINARY (IMAGE UPLOAD) ---
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# --- VNPAY PAYMENT ---
VNP_TMN_CODE=your_tmn_code
VNP_HASH_SECRET=your_hash_secret
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:3000/api/payment/vnpay_return

# --- ZALO PAY ---
ZALO_APP_ID=2553
ZALO_KEY1=PcY4iZIKFCIdgZvA21hhQ
ZALO_KEY2=kLtgPl8HHhfvMuDHPwKfg
ZALO_ENDPOINT=https://sb-openapi.zalopay.vn/v2/create
```

---

## 📏 Quy chuẩn Coding

### 1. Naming Convention
*   **Files:** `kebab-case` (e.g., `user-profile.controller.ts`).
*   **Classes:** `PascalCase` (e.g., `UserProfileController`).
*   **Variables/Functions:** `camelCase` (e.g., `getUserProfile`).
*   **Interfaces/Types:** `PascalCase` (e.g., `UserResponse`).

### 2. DTO (Data Transfer Object)
Mọi input từ client **phải** có DTO tương ứng và được validate chặt chẽ.

```typescript
export class CreateOrderDto {
  @IsUUID()
  @IsNotEmpty()
  tableId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
```

### 3. Response Format
Tất cả API response, dù thành công hay thất bại, đều tuân theo chuẩn:

```json
{
  "statusCode": 200,
  "message": "Operation successful",
  "data": { ... }, // Dữ liệu trả về
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

## 🚨 Xử lý lỗi

Hệ thống sử dụng **Global Exception Filter** để bắt lỗi. Bạn chỉ cần throw standard HTTP exceptions của NestJS:

*   `BadRequestException` (400): Dữ liệu đầu vào sai.
*   `UnauthorizedException` (401): Chưa đăng nhập hoặc Token hết hạn.
*   `ForbiddenException` (403): Không có quyền truy cập.
*   `NotFoundException` (404): Không tìm thấy tài nguyên.
*   `ConflictException` (409): Dữ liệu bị trùng (ví dụ trùng email).

---

## 🧪 Testing & QA

Chúng tôi coi trọng chất lượng code. Mọi tính năng quan trọng đều phải có Unit Test.

```bash
# Chạy Unit Tests
npm run test

# Chạy E2E Tests
npm run test:e2e

# Kiểm tra độ bao phủ (Coverage)
npm run test:cov
```

**Quy tắc:**
*   Service phải được mock dependencies khi test Controller.
*   Repository phải được mock khi test Service.

---

## 🚀 Deployment

### Build Production
Code TypeScript sẽ được biên dịch sang JavaScript thuần trong thư mục `dist`.

```bash
npm run build
```

### PM2 (Process Manager)
Trên môi trường Production, sử dụng PM2 để chạy ứng dụng ở chế độ cluster (tận dụng đa nhân CPU).

`ecosystem.config.js`:
```javascript
module.exports = {
  apps: [{
    name: "smart-restaurant-api",
    script: "./dist/main.js",
    instances: "max",
    exec_mode: "cluster",
    env: {
      NODE_ENV: "production",
    }
  }]
}
```

Start app:
```bash
pm2 start ecosystem.config.js
```

---

## ❓ FAQ & Troubleshooting

**Q: Tại sao tôi bị lỗi Prisma Client not initialized?**
A: Hãy chắc chắn bạn đã chạy `npx prisma generate` sau khi cài đặt modules.

**Q: Làm sao để debug Socket.io?**
A: Sử dụng Postman (phiên bản mới nhất hỗ trợ Socket.io) hoặc extension "Socket.io Client Tool" trên Chrome.

**Q: Lỗi CORS khi gọi từ Frontend?**
A: Kiểm tra cấu hình `cors` trong `main.ts` và đảm bảo URL của frontend nằm trong whitelist.

---

<div align="center">
  <sub>Documented by <b>Smart Restaurant Development Team</b></sub>
</div>
