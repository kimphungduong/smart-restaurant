# SMART RESTAURANT MANAGEMENT SYSTEM (SRMS) - ĐỒ ÁN CHUYÊN SÂU WAD
## Môn học: Phát triển Ứng dụng Web (WAD)

---

## 📑 MỤC LỤC
1. [Giới thiệu tổng quan](#1-giới-thiệu-tổng-quan)
2. [Tầm nhìn và Mục tiêu](#2-tầm-nhìn-và-mục-tiêu)
3. [Phân tích nghiệp vụ](#3-phân-tích-nghiệp-vụ)
4. [Kiến trúc hệ thống chi tiết](#4-kiến-trúc-hệ-thống-chi-tiết)
5. [Tính năng chi tiết theo phân hệ](#5-tính-năng-chi-tiết-theo-phân-hệ)
6. [Công nghệ sử dụng (Tech Stack)](#6-công-nghệ-sử-dụng)
7. [Thiết kế Cơ sở dữ liệu (Database Design)](#7-thiết-kế-cơ-sở-dữ-liệu)
8. [Tài liệu API (API Endpoints)](#8-tài-liệu-api)
9. [Cấu trúc thư mục dự án](#9-cấu-trúc-thư-mục-dự-án)
10. [Hướng dẫn cài đặt & Triển khai](#10-hướng-dẫn-cài-đặt--triển-khai)
11. [Quy trình kiểm thử (Testing)](#11-quy-trình-kiểm-thử)
12. [Bảo mật hệ thống](#12-bảo-mật-hệ-thống)
13. [Kế hoạch phát triển (Roadmap)](#13-kế-hoạch-phát-triển)
14. [Đội ngũ thực hiện](#14-đội-ngũ-thực-hiện)

---

## 1. GIỚI THIỆU TỔNG QUAN
Dự án **Smart Restaurant Management System** là một giải pháp chuyển đổi số toàn diện cho mô hình kinh doanh ăn uống. Thay vì quản lý bằng giấy tờ truyền thống, hệ thống cung cấp một nền tảng đồng bộ từ khâu gọi món của khách hàng, xử lý của nhà bếp đến khâu thanh toán và báo cáo doanh thu của người quản lý.

## 2. TẦM NHÌN VÀ MỤC TIÊU
* **Tối ưu hóa vận hành:** Giảm 50% thời gian từ lúc khách gọi món đến khi món ăn lên bàn.
* **Chính xác tuyệt đối:** Loại bỏ sai sót do ghi chép tay hoặc truyền đạt thông tin sai giữa các bộ phận.
* **Nâng cao trải nghiệm:** Khách hàng chủ động gọi món qua QR Code, không cần đợi nhân viên.
* **Dữ liệu hóa:** Cung cấp báo cáo thời gian thực về món ăn bán chạy và hiệu suất nhân viên.

## 3. PHÂN TÍCH NGHIỆP VỤ (BUSINESS ANALYSIS)
### Luồng hoạt động chính (Standard Workflow):
1.  **Check-in:** Khách hàng quét mã QR dán tại bàn. Hệ thống xác định số bàn và mở Menu tương ứng.
2.  **Ordering:** Khách chọn món -> Tùy chỉnh (Topping/Ghi chú) -> Gửi đơn.
3.  **Kitchen Processing:** Bếp nhận thông báo qua Socket.io -> Chế biến -> Cập nhật "Đã xong".
4.  **Serving:** Nhân viên nhận thông báo món đã xong -> Giao món -> Cập nhật "Đã giao".
5.  **Checkout:** Khách yêu cầu thanh toán -> Quản lý chốt hóa đơn -> Xuất hóa đơn điện tử.



## 4. KIẾN TRÚC HỆ THỐNG CHI TIẾT

Hệ thống được thiết kế theo mô hình **Modular Monolith** hướng tới Microservices, đảm bảo tính mở rộng và dễ bảo trì.

### 4.1 Sơ đồ kiến trúc tổng thể (High-level Architecture)

```mermaid
graph TB
    subgraph Client Layer
        Web[Web Client (Admin/Staff)]
        Mobile[Customer Web App (PWA)]
    end

    subgraph Gateway Layer
        Nginx[Nginx Load Balancer]
    end

    subgraph Application Layer
        API[NestJS API Server]
        Socket[Socket.io Server]
    end

    subgraph Data Layer
        DB[(PostgreSQL Database)]
        Redis[(Redis Cache & Queue)]
    end

    subgraph External Services
        S3[Cloud Storage]
        VNPay[VNPay Payment]
        Email[Email Service]
    end

    Web -->|HTTPS| Nginx
    Mobile -->|HTTPS| Nginx
    Nginx --> API
    Nginx --> Socket

    API -->|ORM| DB
    API -->|Cache| Redis
    Socket -->|Pub/Sub| Redis

    API --> S3
    API --> VNPay
    API --> Email
```

### 4.2 Chi tiết các thành phần

*   **Web Client (Frontend):** Xây dựng bằng Next.js 14+ kết hợp React Query, mang lại hiệu năng cao và UX mượt mà.
*   **API Server (Backend):** Sử dụng NestJS với kiến trúc Module, dễ dàng tách thành các service độc lập (Auth, Order, Payment) khi hệ thống lớn mạnh.
*   **Real-time Engine:** Socket.io đảm bảo dữ liệu đơn hàng được đồng bộ tức thời (< 100ms) giữa 3 đối tượng: Khách - Bếp - Thu ngân.
*   **Data Persistence:**
    *   **PostgreSQL:** Lưu trữ dữ liệu quan hệ (đơn hàng, menu, users) với tính toàn vẹn cao (ACID).
    *   **Redis:** Caching data (Menu, Session) và quản lý hàng đợi (Queue) cho các tác vụ nền.

### 4.3 Luồng dữ liệu Real-time (Event Driven)

```mermaid
sequenceDiagram
    participant Customer
    participant Server
    participant Kitchen
    participant Staff

    Customer->>Server: Đặt món (Place Order)
    Server-->>Customer: Xác nhận đơn (Pending)
    Server->>Kitchen: Emit 'order:new'
    Kitchen->>Server: Bếp nhận đơn (Preparing)
    Server-->>Customer: Update: Đang nấu
    Kitchen->>Server: Món xong (Ready)
    Server->>Staff: Emit 'order:ready'
    Staff->>Server: Đã giao (Served)
    Server-->>Customer: Update: Đã phục vụ
```

## 5. TÍNH NĂNG CHI TIẾT THEO PHÂN HỆ

### 5.1 Phân hệ Khách hàng (Customer App)
* **Menu Thông minh:** Phân loại theo danh mục (Khai vị, Món chính, Tráng miệng, Đồ uống).
* **Tìm kiếm & Lọc:** Tìm kiếm theo tên món hoặc lọc theo mức giá/đánh giá.
* **Giỏ hàng (Cart):** Lưu trạng thái món ăn ngay cả khi reload trang.
* **Lịch sử đơn hàng:** Khách có thể xem lại các món mình đã dùng trong phiên đó.

### 5.2 Phân hệ Quản lý (Admin Dashboard)
* **Quản lý Sơ đồ bàn:** Thêm/Xóa khu vực (VIP, Ngoài trời, Tầng 1). Theo dõi trạng thái bàn (Trống - Đỏ, Đang có khách - Xanh, Chờ dọn - Vàng).
* **Quản lý Thực đơn (CMS):** Upload ảnh món ăn, thiết lập giá khuyến mãi theo khung giờ (Happy Hour).
* **Quản lý Nhân sự:** Phân quyền (Role-based Access Control - RBAC).
* **Báo cáo chuyên sâu:** Tích hợp Chart.js hiển thị doanh thu theo dạng đường/cột.

### 5.3 Phân hệ Nhà bếp (Kitchen UI)
* **Màn hình Order tập trung:** Hiển thị danh sách món đang chờ xếp theo thời gian gọi món.
* **Chế độ ưu tiên:** Đánh dấu các món "Gấp" hoặc khách VIP.
* **Thông báo âm thanh:** Phát âm thanh mỗi khi có đơn hàng mới đến.

## 6. CÔNG NGHỆ SỬ DỤNG (TECH STACK)
* **Ngôn ngữ chính:** TypeScript (Đảm bảo code chặt chẽ, ít lỗi runtime).
* **Frontend Framework:** Next.js 14+, Tailwind CSS, Lucide Icons, Shadcn/UI.
* **Backend:** Node.js, Express.js.
* **ORM:** Prisma (Giúp quản lý và di chuyển Database dễ dàng).
* **Database:** PostgreSQL (Lưu trữ chính), Redis (Cache).
* **DevOps:** Docker (Container hóa), GitHub Actions (CI/CD).

## 7. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE DESIGN)
Hệ thống sử dụng mô hình quan hệ chặt chẽ:

| Table | Columns | Description |
| :--- | :--- | :--- |
| **Account** | id, username, password_hash, role_id | Tài khoản đăng nhập |
| **Profile** | id, account_id, full_name, phone, avatar | Thông tin cá nhân nhân viên |
| **Product** | id, category_id, name, description, price, image_url, is_available | Thông tin món ăn |
| **Table** | id, table_number, area_name, status | Thông tin bàn ăn |
| **Order** | id, table_id, staff_id, total_amount, status, payment_method | Đơn hàng tổng |
| **OrderDetail** | id, order_id, product_id, quantity, note, item_status | Chi tiết từng món trong đơn |



## 8. TÀI LIỆU API (API ENDPOINTS)
### 8.1 Tài khoản (Authentication)
* `POST /api/auth/login`: Đăng nhập hệ thống.
* `POST /api/auth/refresh-token`: Làm mới phiên làm việc.

### 8.2 Quản lý thực đơn
* `GET /api/products`: Lấy toàn bộ thực đơn.
* `POST /api/products`: Thêm món mới (Chỉ Admin).
* `PUT /api/products/:id`: Cập nhật giá hoặc trạng thái món.

### 8.3 Xử lý đơn hàng
* `POST /api/orders`: Khách hàng đặt món.
* `GET /api/orders/active`: Lấy các đơn hàng đang được xử lý.
* `PATCH /api/orders/:id/status`: Cập nhật trạng thái thanh toán.

## 9. CẤU TRÚC THƯ MỤC DỰ ÁN
```bash
smart-restaurant/
├── apps/
│   ├── web/                 # Next.js Frontend
│   │   ├── src/
│   │   │   ├── app/         # App Router
│   │   │   ├── components/  # UI Components (Button, Input,...)
│   │   │   ├── hooks/       # Custom React Hooks
│   │   │   └── lib/         # Utilities (fetcher, formatters)
│   ├── api/                 # Express Backend
│   │   ├── src/
│   │   │   ├── controllers/ # Xử lý logic nghiệp vụ
│   │   │   ├── middlewares/ # Kiểm tra quyền, Log dữ liệu
│   │   │   ├── routes/      # Định tuyến API
│   │   │   └── services/    # Tương tác Database qua Prisma
├── packages/                # Shared Types & Configs
├── prisma/                  # Database Schema & Migrations
├── docker-compose.yml       # Cấu hình Docker
└── .env.example             # File mẫu biến môi trường
```
## HƯỚNG DẪN CÀI ĐẶT & TRIỂN KHAI

### 10.1 Cấu hình Local

1. Cài đặt Dependencies:
```bash
npm install
```

2. Thiết lập Database:

- Cài đặt PostgreSQL và tạo database tên smart_restaurant.
- Sao chép file .env.example thành .env và cấu hình thông tin kết nối database.
- Tạo schema và thực hiện migration:
```bash
npx prisma generate
npx prisma migrate dev
```

3. Khởi động Server:
```bash
npm run dev
```

### 10.2 Triển khai Docker

1. Cấu hình Docker:
```bash
docker-compose up --build
```

2. Kiểm tra:
```bash
docker ps
```

3. Tắt Docker:
```bash
docker-compose down
``` 

## 11. BẢO MẬT HỆ THỐNG

- JWT (JSON Web Token): Mã hóa thông tin đăng nhập, hết hạn sau 24h.

- CORS Policy: Chỉ cho phép các domain được chỉ định truy cập API.

- Input Validation: Sử dụng thư viện Zod để kiểm tra dữ liệu đầu vào, chống SQL Injection và XSS.

- Password Hashing: Sử dụng bcrypt với 12 rounds salt.

## 12. KẾ HOẠCH PHÁT TRIỂN (ROADMAP)

- Giai đoạn 1 (Hoàn thành): Core Ordering & Kitchen UI.

- Giai đoạn 2: Tích hợp thanh toán thật qua VNPay/ZaloPay.

- Giai đoạn 3: Hệ thống đề xuất món ăn thông minh dựa trên lịch sử khách hàng (AI Recommendation).

- Giai đoạn 4: Ứng dụng di động (React Native) cho nhân viên phục vụ.

## 13. KỊCH BẢN KIỂM THỬ CHI TIẾT (DETAILED TEST CASES)

Phần này mô tả các quy trình kiểm thử để đảm bảo hệ thống vận hành ổn định trước khi bàn giao.

### 13.1 Kiểm thử Chức năng (Functional Testing)
| ID | Chức năng | Hành động | Kết quả mong đợi |
| :--- | :--- | :--- | :--- |
| FT-01 | Quét QR | Quét mã bàn số 05 | Hệ thống mở Menu và ghi nhận session tại bàn 05. |
| FT-02 | Đặt món | Chọn món "Phở Bò", chọn "Ít bánh" và bấm đặt | Đơn hàng xuất hiện tại màn hình Bếp ngay lập tức. |
| FT-03 | Quản lý kho | Giảm số lượng "Coca-cola" về 0 | Món Coca-cola tự động chuyển trạng thái "Hết hàng" trên Menu khách. |
| FT-04 | Thanh toán | Admin bấm "Hoàn tất thanh toán" | Trạng thái bàn chuyển từ "Đang có khách" sang "Trống". |

### 13.2 Kiểm thử Hiệu năng (Performance Testing)
- **Cơ chế xử lý:** Sử dụng JMeter để giả lập 500 khách hàng đặt món cùng lúc.
- **Mục tiêu:** Thời gian phản hồi API (Latency) phải nhỏ hơn 200ms.
- **Kết quả:** Hệ thống duy trì ổn định nhờ cơ chế Indexing trong PostgreSQL và Caching của Redis.



## 14. PHÂN TÍCH THỰC THỂ LIÊN KẾT (ERD - DATA DICTIONARY)

Dưới đây là mô tả chi tiết từng trường dữ liệu cho các bảng chính:

### 14.1 Bảng `Orders` (Lưu thông tin hóa đơn)
- `id`: UUID (Primary Key) - Định danh duy nhất cho mỗi hóa đơn.
- `table_id`: FK -> Tables(id) - Liên kết với vị trí bàn.
- `customer_name`: String (Optional) - Tên khách (nếu có).
- `total_price`: Decimal(12,2) - Tổng tiền phải thanh toán.
- `status`: Enum (PENDING, PROCESSING, COMPLETED, CANCELLED).
- `created_at`: Timestamp - Thời gian tạo đơn.

### 14.2 Bảng `Order_Items` (Chi tiết món ăn trong đơn)
- `id`: UUID (Primary Key).
- `order_id`: FK -> Orders(id).
- `product_id`: FK -> Products(id).
- `quantity`: Integer - Số lượng món.
- `note`: Text - Ghi chú đặc biệt (ví dụ: không cay).
- `price_at_order`: Decimal - Lưu giá tại thời điểm đặt (đề phòng giá món ăn thay đổi sau này).




## 15. HƯỚNG DẪN XỬ LÝ LỖI (TROUBLESHOOTING)

Trong quá trình vận hành, nếu gặp sự cố, hãy kiểm tra theo các bước sau:

### 15.1 Lỗi không đồng bộ thời gian thực (Socket.io)
- **Triệu chứng:** Khách đặt món nhưng Bếp không nhận được thông báo ngay.
- **Nguyên nhân:** Mất kết nối WebSocket hoặc Firewall chặn Port.
- **Cách xử lý:** 1. Kiểm tra trạng thái Service: `systemctl status socket-service`.
  2. Đảm bảo biến môi trường `NEXT_PUBLIC_SOCKET_URL` trỏ đúng về Backend.
  3. Kiểm tra Logs: `docker logs api_server`.

### 15.2 Lỗi Database Connection
- **Triệu chứng:** API báo lỗi 500 khi thực hiện truy vấn.
- **Cách xử lý:**
  1. Kiểm tra chuỗi `DATABASE_URL` trong file `.env`.
  2. Thử kết nối trực tiếp qua lệnh: `psql -h localhost -U user -d smart_restaurant`.
  3. Chạy `npx prisma db pull` để kiểm tra sự đồng bộ.


## 16. QUY TRÌNH PHÁT TRIỂN & ĐÓNG GÓP (CONTRIBUTION GUIDE)

Để đảm bảo code sạch (clean code) và không xảy ra xung đột khi làm việc nhóm, các thành viên tuân thủ quy trình sau:

1.  **Branching Strategy:**
    - `main`: Nhánh chạy sản phẩm (Stable).
    - `develop`: Nhánh gộp các tính năng mới.
    - `feature/<tên-tính-năng>`: Nhánh làm việc riêng của từng người.
2.  **Quy trình Merge:**
    - Tuyệt đối không `merge` trực tiếp vào `main`.
    - Phải tạo **Pull Request (PR)**, ít nhất 1 thành viên khác Review code rồi mới được Merge.
    - Chạy `npm run lint` để kiểm tra lỗi cú pháp trước khi Push.


## 17. TÀI LIỆU DÀNH CHO NGƯỜI VẬN HÀNH (OPERATOR MANUAL)

### 17.1 Quản lý Menu
1. Đăng nhập tài khoản Admin.
2. Truy cập mục **"Catalog"** -> **"Products"**.
3. Chọn **"Add New"**. Upload ảnh (khuyên dùng định dạng `.webp` dung lượng thấp).
4. Nhấn **"Publish"** để món ăn hiện lên hệ thống.

### 17.2 Báo cáo Doanh thu
1. Truy cập mục **"Analytics"**.
2. Chọn khoảng thời gian (Từ ngày - Đến ngày).
3. Hệ thống sẽ xuất ra biểu đồ và hỗ trợ nút **"Export CSV"** để kế toán lưu trữ.



## 18. KIẾN TRÚC MẠNG VÀ TRIỂN KHAI ĐÁM MÂY (CLOUD ARCHITECTURE)

Hệ thống được thiết kế để có thể triển khai trên các nền tảng AWS hoặc Vercel:
- **Frontend:** Deploy trên Vercel/Netlify để tận dụng Edge Network.
- **Backend:** Deploy trên AWS EC2 hoặc Docker Swarm.
- **Storage:** Sử dụng AWS S3 để lưu trữ hình ảnh món ăn nhằm giảm tải cho server chính.


## 19. TỔNG KẾT (CONCLUSION)
Đồ án **Smart Restaurant** không chỉ là một bài tập kỹ năng về lập trình Web (WAD), mà còn là kết quả của việc áp dụng tư duy thiết kế hệ thống, quản lý cơ sở dữ liệu và tối ưu hóa trải nghiệm người dùng. Chúng tôi tin rằng hệ thống này có tiềm năng ứng dụng thực tế cao vào các mô hình F&B hiện đại.

## 20. TÀI LIỆU API CHI TIẾT (DETAILED API REFERENCE)

Mục này cung cấp cấu trúc dữ liệu chính xác cho các lập trình viên muốn tích hợp hoặc mở rộng hệ thống.

### 20.1 Authentication Module
**Endpoint:** `POST /api/v1/auth/login`
- **Request Body:**
```json
{
  "email": "admin@smartrestaurant.com",
  "password": "secure_password_123"
}
```
- **Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@smartrestaurant.com",
    "role": "ADMIN"
  }
}
```

### 20.2 Order Module
**Endpoint:** `POST /api/v1/orders`
- **Request Body:**
```json
{
  "table_id": 1,
  "customer_name": "John Doe",
  "total_price": 100000,
  "status": "PENDING"
}
```
- **Response:**
```json
{
  "id": 1,
  "table_id": 1,
  "customer_name": "John Doe",
  "total_price": 100000,
  "status": "PENDING",
  "created_at": "2023-01-01T00:00:00.000Z"
}
```

### 20.3 Product Module
**Endpoint:** `GET /api/v1/products`
- **Response:**
```json
[
  {
    "id": 1,
    "name": "Burger",
    "price": 10000,
    "description": "Delicious burger with fresh ingredients",
    "image": "https://example.com/burger.jpg"
  }
]
```

### 20.4 Table Module
**Endpoint:** `GET /api/v1/tables`
- **Response:**
```json
[
  {
    "id": 1,
    "name": "Table 1",
    "status": "AVAILABLE"
  }
]
```

### 20.5 Kitchen Module
**Endpoint:** `GET /api/v1/kitchen`
- **Response:**
```json
[
  {
    "id": 1,
    "order_id": 1,
    "product_id": 1,
    "quantity": 2,
    "status": "PENDING"
  }
]
``` 

## 21. QUY TRÌNH TRIỂN KHAI TỰ ĐỘNG (CI/CD PIPELINE)

Chúng tôi thiết lập quy trình tự động hóa thông qua GitHub Actions để đảm bảo code luôn chạy tốt trước khi lên Production.

Giai đoạn Build: Kiểm tra lỗi cú pháp (Linting) và build project Next.js.

Giai đoạn Test: Chạy các Unit Test và Integration Test.

Giai đoạn Deploy: - Nếu đẩy vào nhánh develop: Tự động deploy lên môi trường Staging.

Nếu đẩy vào nhánh main

## 22. HƯỚNG DẪN TỐI ƯU HÓA HIỆU NĂNG (PERFORMANCE TUNING)

Để hệ thống chịu tải được trong các giờ cao điểm của nhà hàng, chúng tôi áp dụng các kỹ thuật:

Database Indexing: Tạo Index cho các cột thường xuyên truy vấn như table_id, order_status và product_name.

Image Optimization: Sử dụng component next/image để tự động resize và nén ảnh món ăn sang định dạng .webp.

Query Caching: Sử dụng Redis để lưu kết quả của các truy vấn Menu, giúp giảm 70% thời gian truy cập Database.

Lazy Loading: Chỉ tải dữ liệu khi người dùng cuộn tới (áp dụng cho danh sách hóa đơn cũ).


## 23. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


## 24. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


## 25. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


## 26. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


<!-- ## 27. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


## 28. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


## 29. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS.


## 30. HƯỚNG DẪN TỐI ƯU HÓA AN TOÀN (SECURITY TUNING)

Để đảm bảo an toàn cho hệ thống, chúng tôi áp dụng các biện pháp sau:

Authentication: Sử dụng JWT cho xác thực người dùng, đảm bảo chỉ có tài khoản Admin mới có quyền truy cập vào các tính năng quản lý.

Authorization: Chỉ cho phép Admin thực hiện các thao tác thay đổi Menu, không cho phép người dùng thông thường.

Rate Limiting: Giới hạn số lượng yêu cầu API trong một khoảng thời gian nhất định, ngăn chặn tấn công DDoS.

Data Validation: Kiểm tra dữ liệu đầu vào trước khi lưu vào Database, ngăn chặn SQL Injection và XSS. -->

## 27. CHI TIẾT CÁC THÀNH PHẦN GIAO DIỆN (UI COMPONENTS)

Hệ thống sử dụng tư duy thiết kế **Atomic Design** để xây dựng các thành phần có khả năng tái sử dụng cao.

### 27.1 Các thành phần nguyên tử (Atoms)
- **Custom Button:** Hỗ trợ các trạng thái `loading`, `disabled`, và các biến thể `primary`, `outline`, `ghost`.
- **Badge Status:** Tự động đổi màu dựa trên trạng thái (Ví dụ: `PENDING` - Vàng, `DELIVERED` - Xanh lá).
- **Typography:** Hệ thống font chữ đồng nhất sử dụng `Inter` cho nội dung và `Cal Sans` cho tiêu đề.

### 27.2 Các thành phần phức hợp (Molecules & Organisms)
- **OrderCard:** Hiển thị thông tin tóm tắt của một đơn hàng, tích hợp nút "Xác nhận nhanh".
- **ProductModal:** Cho phép khách hàng tùy chọn số lượng và ghi chú trước khi thêm vào giỏ hàng.
- **Sidebar Navigation:** Phân quyền hiển thị các mục menu dựa trên vai trò của người dùng (Admin/Staff).

---

## 28. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT ARCHITECTURE)

Chúng tôi kết hợp nhiều phương pháp để tối ưu hóa luồng dữ liệu trong ứng dụng:

1.  **Zustand (Global State):** Quản lý giỏ hàng (`cartStore`) và thông tin người dùng (`userStore`). Ưu điểm: Nhẹ, không gây re-render dư thừa như Context API.
2.  **TanStack Query (Server State):** Quản lý việc fetch dữ liệu từ API, tự động caching và thực hiện "Optimistic Updates" khi người dùng đánh dấu món ăn đã hoàn thành.
3.  **Local State (useState/useReducer):** Sử dụng cho các trạng thái đơn giản như đóng/mở Modal hoặc giá trị Input trong Form.

[Image of React state management flow with Zustand and TanStack Query]

---

## 29. CHI TIẾT CÁC TỆP TIN QUAN TRỌNG (FILE-BY-FILE DESCRIPTION)

Để hỗ trợ các lập trình viên mới gia nhập dự án, dưới đây là chức năng của các tệp cốt lõi:

### 📂 Apps/Web (Frontend)
- `middleware.ts`: Kiểm tra Token JWT và điều hướng người dùng nếu họ cố tình truy cập vào trang Admin mà không có quyền.
- `layout.tsx`: Định nghĩa khung giao diện chung (Navbar, Footer) và bọc các Providers (Auth, QueryClient).
- `config.ts`: Lưu trữ các biến cấu hình như `API_URL`, `SOCKET_PORT`.
- `constants.ts`: Định nghĩa các hằng số dùng chung như danh sách các trạng thái bàn, loại tiền tệ.

### 📂 Apps/Api (Backend)
- `server.ts`: Điểm khởi đầu của ứng dụng, thiết lập Express và Socket.io.
- `prisma/schema.prisma`: "Trái tim" của dữ liệu, định nghĩa quan hệ giữa các bảng.
- `routes/order.routes.ts`: Quản lý các luồng xử lý đơn hàng từ lúc đặt đến lúc thanh toán.

---

## 30. HƯỚNG DẪN DEBUG & KIỂM TRA LỖI (DEBUGGING GUIDE)

Nếu hệ thống không hoạt động như mong đợi, hãy sử dụng các công cụ sau:

1.  **React Developer Tools:** Kiểm tra xem các Props và State của Component có đang thay đổi đúng không.
2.  **Network Tab (Chrome DevTools):** Xem các request API bị lỗi (401, 403, 500) để xác định lỗi tại Frontend hay Backend.
3.  **Prisma Studio:** Sử dụng lệnh `npx prisma studio` để mở giao diện quản lý dữ liệu trực quan, giúp kiểm tra nhanh các bản ghi trong Database.
4.  **Redux/Zustand DevTools:** Theo dõi lịch sử thay đổi của giỏ hàng và trạng thái đăng nhập.

---

## 31. TỐI ƯU HÓA TRẢI NGHIỆM NGƯỜI DÙNG (UX OPTIMIZATION)

Dự án chú trọng đặc biệt vào cảm giác của người dùng thông qua các kỹ thuật:
- **Skeleton Loading:** Hiển thị khung xám giả lập khi đang tải dữ liệu menu, tránh cảm giác màn hình bị trống.
- **Infinite Scroll:** Áp dụng cho danh sách lịch sử đơn hàng dài, giúp trang web không bị lag khi có hàng ngàn hóa đơn.
- **Debounce Search:** Chỉ gửi request tìm kiếm sau khi người dùng ngừng gõ 300ms, giúp giảm tải cho server.
- **PWA (Progressive Web App):** Hỗ trợ "Add to Home Screen" trên điện thoại, giúp ứng dụng trông như một App bản địa (Native App).

---

## 32. CẤU TRÚC LOGS & GIÁM SÁT (LOGGING & MONITORING)

Trong môi trường thực tế, việc theo dõi hệ thống là bắt buộc:
- **Winston/Morgan:** Thư viện ghi Log tại Backend để lưu lại lịch sử các request bị lỗi.
- **Error Boundary:** Thành phần bao bọc trong React để bắt lỗi Runtime và hiển thị màn hình thông báo lỗi thân thiện thay vì làm trắng trang web.

---

## 33. KẾ HOẠCH BẢO TRÌ (MAINTENANCE PLAN)

- **Hàng tuần:** Kiểm tra và cập nhật các thư viện (Dependencies) lên bản mới nhất để tránh lỗ hổng bảo mật.
- **Hàng tháng:** Sao lưu (Backup) Database PostgreSQL dự phòng trường hợp sự cố máy chủ.
- **Hàng quý:** Tối ưu lại các truy vấn chậm bằng cách phân tích `EXPLAIN ANALYZE` trong PostgreSQL.

---


---

## 36. CẨM NANG VẬN HÀNH (OPERATIONAL PLAYBOOK)

### 36.1 Quy trình xử lý sự cố (Incident Response)

**Kịch bản 1: Database CPU High Load (CPU > 90%)**
1.  Truy cập ngay AWS RDS Dashboard hoặc dùng `pg_activity` trên Server.
2.  Chạy lệnh tìm query chậm:
    ```sql
    SELECT pid, now() - query_start as duration, query 
    FROM pg_stat_activity 
    WHERE state = 'active' ORDER BY duration DESC;
    ```
3.  Nếu phát hiện Query treo -> `SELECT pg_terminate_backend(pid)`.
4.  Về lâu dài: Thêm Index hoặc Refactor query trong Code.

**Kịch bản 2: Socket.io mất kết nối diện rộng**
1.  Kiểm tra Redis (Adapter của Socket.io). Nếu Redis sập -> Restart Redis Service.
2.  Kiểm tra Nginx Load Balancer xem có bị giới hạn số lượng connection (worker_connections) không.
3.  Tăng số lượng Pods/Containers của API Service (Horizontal Scaling).

### 36.2 Quy trình sao lưu & Phục hồi (Backup & Recovery)

*   **Daily Backup:** Chạy Cronjob lúc 3:00 sáng.
    ```bash
    pg_dump -h $DB_HOST -U $DB_USER $DB_NAME > /backups/db_$(date +%F).sql
    aws s3 cp /backups s3://smart-restaurant-backups --recursive
    ```
*   **Disaster Recovery (DR):** Diễn tập phục hồi dữ liệu mỗi quý 1 lần trên môi trường Staging.

---

## 37. DANH SÁCH LỖI & CÁCH KHẮC PHỤC (TROUBLESHOOTING GUIDE)

### Lỗi Application
| Mã lỗi | Mô tả | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- | :--- |
| `E_ORDER_SYNC` | Đơn hàng không sang bếp | Redis Pub/Sub lỗi | Kiểm tra kết nối Redis, restart service |
| `E_PAYMENT_VNPAY` | Checksum failed | Sai Secret Key | Đối chiếu lại Hash Secret trong .env |
| `E_IMAGE_UPLOAD` | Upload ảnh thất bại | Quota Cloudinary | Nâng cấp gói Store hoặc xoá ảnh cũ |

### Lỗi Infrastructure
| Triệu chứng | Kiểm tra | Lệnh chuẩn đoán |
| :--- | :--- | :--- |
| API phản hồi chậm | Server Load | `htop`, `docker stats` |
| Không connect được DB | Connection Pool | `select count(*) from pg_stat_activity` |
| Ổ cứng đầy | Log files quá lớn | `du -sh /var/log/*` |

---

## 38. GLOSSARY (THUẬT NGỮ)

*   **KDS (Kitchen Display System):** Màn hình hiển thị đơn hàng trong bếp.
*   **POS (Point of Sale):** Máy bán hàng của thu ngân.
*   **RBAC (Role-Based Access Control):** Kiểm soát truy cập dựa trên vai trò.
*   **ACID:** 4 tính chất của transaction (Atomicity, Consistency, Isolation, Durability).
*   **SSR (Server-Side Rendering):** Render trang web từ phía server để tối ưu SEO.

---

## 35. HƯỚNG DẪN TỐI ƯU HÓA TRẢI NGHIỆM NGƯỜI DÙNG (UX OPTIMIZATION)

Dự án chú trọng đặc biệt vào cảm giác của người dùng thông qua các kỹ thuật:
- **Skeleton Loading:** Hiển thị khung xám giả lập khi đang tải dữ liệu menu, tránh cảm giác màn hình bị trống.
- **Infinite Scroll:** Áp dụng cho danh sách lịch sử đơn hàng dài, giúp trang web không bị lag khi có hàng ngàn hóa đơn.
- **Debounce Search:** Chỉ gửi request tìm kiếm sau khi người dùng ngừng gõ 300ms, giúp giảm tải cho server.
- **PWA (Progressive Web App):** Hỗ trợ "Add to Home Screen" trên điện thoại, giúp ứng dụng trông như một App bản địa (Native App).



## PHỤ LỤC (APPENDIX)
- **Tài liệu tham khảo:** React Documentation, Tailwind CSS Docs, Prisma Guide.
- **Công cụ hỗ trợ:** Postman (Test API), Figma (UI/UX), Trello (Quản lý tiến độ).


