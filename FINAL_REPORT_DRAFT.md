# II. MÔ TẢ HỆ THỐNG

## 1. Tổng quan
Smart Restaurant Management System (SRMS) là hệ thống website hỗ trợ quản lý quy trình gọi món và phục vụ tại nhà hàng. Thay vì ghi món ra giấy, khách hàng sẽ quét mã QR tại bàn để xem thực đơn và tự gọi món trên điện thoại.

Thông tin đơn hàng sau đó được gửi trực tiếp đến màn hình của bộ phận bếp để chế biến. Nhân viên phục vụ và quản lý có thể theo dõi trạng thái các bàn ăn, kiểm tra đơn hàng và xem thống kê doanh thu ngay trên hệ thống. Mục tiêu chính là giúp việc gọi món nhanh hơn, tránh nhầm lẫn và giúp nhà hàng quản lý số liệu dễ dàng hơn.

## 2. Kiến trúc kỹ thuật
Hệ thống được tổ chức theo mô hình **Monorepo** giúp quản lý tập trung toàn bộ mã nguồn Frontend và Backend trong một kho chứa duy nhất. Cấu trúc chia thành 3 phân hệ rõ ràng: `apps/web-customer` (cho khách hàng), `apps/web` (cho nhân viên/quản lý) và `apps/api` (máy chủ).

*   **Frontend (Giao diện):**
    *   **Customer App:** Xây dựng bằng **Next.js** tối ưu cho thiết bị di động. Ứng dụng hoạt động như một Web App (PWA) giúp khách hàng truy cập nhanh qua QR Code mà không cần tải cài đặt.
    *   **Management Dashboard:** Sử dụng **React** kết hợp thư viện **Shadcn/UI** và **Tailwind CSS** để xây dựng giao diện quản lý chuyên nghiệp, hỗ trợ hiển thị sơ đồ bàn và biểu đồ báo cáo trực quan trên máy tính/tablet.

*   **Backend (Xử lý trung tâm):**
    *   **Server:** Chạy trên môi trường **Node.js** (Framework Express/NestJS), xử lý hàng nghìn yêu cầu đồng thời.
    *   **Database:** Sử dụng **PostgreSQL** lưu trữ dữ liệu quan hệ (đơn hàng, menu). Tương tác cơ sở dữ liệu thông qua **Prisma ORM** giúp đảm bảo an toàn dữ liệu và dễ dàng bảo trì.
    *   **Cache:** Tích hợp **Redis** để lưu đệm danh sách món ăn, giảm tải truy vấn trực tiếp vào database giúp tốc độ tải menu cực nhanh.

*   **Real-time (Thời gian thực):**
    *   Sử dụng giao thức **WebSocket** thông qua thư viện **Socket.io**.
    *   Hệ thống hoạt động theo cơ chế **Sự kiện (Event-driven):** Ngay khi API nhận đơn hàng mới từ khách (`order.created`), Server sẽ bắn tín hiệu tức thì tới kênh của nhà bếp (`kitchen.new_order`), giúp thông tin đồng bộ dưới 100ms mà không cần người dùng tải lại trang.

## 3. Tính năng nổi bật
Hệ thống được thiết kế với 4 phân hệ riêng biệt, phục vụ nhu cầu cụ thể của từng bộ phận trong nhà hàng:

### a. Khách hàng (Customer Web App)
*   **Quét QR gọi món:** Khách dùng điện thoại quét mã tại bàn để xem menu và gọi món mà không cần tải ứng dụng.
*   **Tùy chọn món ăn:** Giao diện trực quan cho phép chọn topping, size và thêm ghi chú (ví dụ: ít ngọt, không hành).
*   **Theo dõi đơn hàng:** Khách có thể xem trực tiếp trạng thái món ăn của mình (đang chuẩn bị hay đã xong) ngay trên điện thoại.

### b. Nhân viên phục vụ (Waiter App)
*   **Quản lý sơ đồ bàn:** Theo dõi trạng thái bàn theo thời gian thực (bàn trống, có khách, chờ thanh toán) qua giao diện sơ đồ trực quan.
*   **Hỗ trợ gọi món:** Nhân viên có thể tạo đơn hoặc thêm món giúp khách trên máy tính bảng nếu khách không dùng smartphone.
*   **Thông báo món xong:** Nhận thông báo tức thì từ bếp khi món ăn đã hoàn tất để mang ra cho khách, giảm thời gian món bị nguội.

### c. Bộ phận Bếp (Kitchen Display System - KDS)
*   **Màn hình bếp kỹ thuật số:** Thay thế máy in bill giấy bằng màn hình hiển thị danh sách món cần làm, sắp xếp thông minh theo thời gian gọi.
*   **Cập nhật tiến độ:** Đầu bếp thao tác chạm để chuyển trạng thái món từ "Đang nấu" sang "Hoàn tất", hệ thống sẽ tự động báo cho phục vụ.

### d. Quản trị viên (Admin Dashboard)
*   **Quản lý thực đơn:** Dễ dàng thêm món mới, cập nhật giá bán, hình ảnh hoặc tắt các món đã hết nguyên liệu.
*   **Báo cáo doanh thu:** Hệ thống tự động tổng hợp số liệu, vẽ biểu đồ doanh thu theo ngày/tuần/tháng và thống kê các món bán chạy nhất để hỗ trợ ra quyết định kinh doanh.

# III. KẾ HOẠCH & TIẾN ĐỘ THỰC HIỆN

Dưới đây là chi tiết các cột mốc phát triển dự án (Milestones) và trạng thái các công việc đã triển khai:

## Milestone 1: Khởi tạo & Thiết kế hệ thống (Deadline: 06/12/2025)
**Mục tiêu:** Xây dựng khung dự án (Skeleton), thiết kế cơ sở dữ liệu và thiết lập môi trường phát triển.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Kiến trúc hệ thống | **Hoàn thành** | Setup Monorepo (Turbo) chia tách Frontend/Backend. Cấu hình Docker cho PostgreSQL và Redis. |
| 2 | Thiết kế CSDL | **Hoàn thành** | Thiết kế ERD, viết Prisma Schema định nghĩa các bảng: Account, Product, Order, Table. |
| 3 | Khung giao diện (UI) | **Hoàn thành** | Cài đặt Tailwind CSS, Shadcn/UI, Lucide Icons. Xây dựng Layout chung (Sidebar, Navbar) responsive. |

## Milestone 2: Xác thực & Bảo mật (Deadline: 13/12/2025)
**Mục tiêu:** Hoàn thiện luồng xác thực người dùng, phân quyền và bảo mật API.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Luồng xác thực | **Hoàn thành** | API Login/Register sử dụng JWT. Hashed password bằng Bcrypt. |
| 2 | Bảo mật Client | **Hoàn thành** | Cấu hình Axios Interceptors tự động Refresh Token khi hết hạn (401 Unauthorized). |
| 3 | Middleware | **Hoàn thành** | Xây dựng Middleware trên Next.js để chặn truy cập trái phép vào các trang Admin/Staff. |

## Milestone 3: Quản lý Bàn & QR Code (Deadline: 20/12/2025)
**Mục tiêu:** Xây dựng chức năng quản lý sơ đồ bàn và phát hành mã QR định danh cho từng bàn.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Quản lý Bàn ăn | **Hoàn thành** | CRUD Bàn ăn (Thêm/Sửa/Xóa). Validate số ghế và khu vực. |
| 2 | Tạo mã QR | **Hoàn thành** | Tạo mã QR chứa Signed Token (gồm TableID + Secret) để bảo mật phiên gọi món. |
| 3 | In & Tải xuống | **Hoàn thành** | Chức năng xuất mã QR ra file PNG/PDF để in ấn dán tại bàn. |

## Milestone 4: Quản lý Thực đơn (Deadline: 27/12/2025)
**Mục tiêu:** Hoàn thành hệ thống CMS quản lý món ăn và danh mục sản phẩm.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Quản lý Món ăn | **Hoàn thành** | CRUD Món ăn. Upload ảnh lên Cloud/Local. Quản lý trạng thái (Còn/Hết). |
| 2 | Phân loại Danh mục | **Hoàn thành** | Phân loại món ăn theo danh mục (Khai vị, Món chính...). |
| 3 | Giao diện Menu | **Hoàn thành** | Hiển thị danh sách món ăn dạng Grid/List, hỗ trợ tìm kiếm và lọc theo giá. |

## Milestone 5: Luồng đặt món Khách hàng (Deadline: 03/01/2026)
**Mục tiêu:** Khách hàng có thể quét QR, chọn món và gửi đơn hàng thành công.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Quét QR & Xác thực | **Hoàn thành** | Logic xử lý URL từ mã QR, xác thực Token bàn ăn và khởi tạo Customer Session. |
| 2 | Giỏ hàng | **Hoàn thành** | Quản lý giỏ hàng bằng Zustand (Client-state). Tính tổng tiền và lưu ghi chú món. |
| 3 | Xử lý Đặt món | **Hoàn thành** | API nhận đơn hàng, tạo bản ghi Order và OrderDetail trong Database. |

## Milestone 6: Vận hành & Real-time (Deadline: 10/01/2026)
**Mục tiêu:** Đồng bộ quy trình giữa Khách - Bếp - Bồi bàn thông qua WebSocket.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Màn hình Bếp (KDS) | **Hoàn thành** | Màn hình bếp nhận đơn Real-time (Socket.io). Cập nhật trạng thái "Đang nấu" -> "Xong". |
| 2 | Dashboard Bồi bàn | **Hoàn thành** | Sơ đồ bàn đổi màu theo trạng thái (Trống/Có khách). Nhận thông báo trả món từ bếp. |
| 3 | Lịch sử Đơn hàng | **Hoàn thành** | Khách xem lại lịch sử các món đã gọi và trạng thái chi tiết của từng món. |

## Milestone 7: Báo cáo & Tối ưu (Deadline: 17/01/2026)
**Mục tiêu:** Hoàn thiện các chức năng quản trị cấp cao và rà soát lỗi toàn hệ thống.

| STT | Công việc | Trạng thái | Chi tiết triển khai |
| :--- | :--- | :--- | :--- |
| 1 | Thống kê Doanh thu | **Hoàn thành** | Tích hợp Chart.js vẽ biểu đồ doanh thu theo Ngày/Tháng và Top món bán chạy. |
| 2 | Quản lý Hóa đơn | **Hoàn thành** | Chức năng xuất hóa đơn tạm tính và xác nhận thanh toán cuối cùng. |
| 3 | Kiểm thử & Rà soát | **Hoàn thành** | Kiểm thử luồng (E2E Testing), fix bugs giao diện và tối ưu UX. |
