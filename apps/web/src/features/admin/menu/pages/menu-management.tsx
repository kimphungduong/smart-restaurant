import { FiPlus, FiFilter, FiGrid, FiEdit2, FiTrash2, FiStar, FiChevronLeft, FiChevronRight, FiSearch, FiEye, FiClock } from 'react-icons/fi';
import { MdDragIndicator } from 'react-icons/md';
import { useState } from 'react';
import { Link } from 'react-router-dom';

// Mock data cho categories
const mockCategories = [
  { id: '1', name: 'Món chính', status: 'active', displayOrder: 1, itemCount: 12, createdAt: '20/10/2023' },
  { id: '2', name: 'Khai vị', status: 'active', displayOrder: 2, itemCount: 8, createdAt: '22/10/2023' },
  { id: '3', name: 'Mùa hè (Tạm ẩn)', status: 'inactive', displayOrder: 3, itemCount: 0, createdAt: '15/06/2023' },
];

// Mock data cho menu items
const mockMenuItems = [
  {
    id: '1',
    name: 'Bò Beefsteak Sốt Tiêu Đen',
    category: 'Món chính',
    price: 250000,
    status: 'available',
    isChefRecommended: true,
    createdAt: '20/10/2023',
    image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop',
  },
  {
    id: '2',
    name: 'Cá Hồi Áp Chảo',
    category: 'Món chính',
    price: 195000,
    status: 'sold_out',
    isChefRecommended: false,
    createdAt: '19/10/2023',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop',
  },
  {
    id: '3',
    name: 'Mỳ Ý Carbonara',
    category: 'Món chính',
    price: 145000,
    status: 'unavailable',
    isChefRecommended: false,
    createdAt: '15/10/2023',
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400&h=300&fit=crop',
  },
  {
    id: '4',
    name: 'Burger Bò Phô Mai',
    category: 'Món chính',
    price: 160000,
    status: 'available',
    isChefRecommended: true,
    createdAt: '10/10/2023',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
  },
  {
    id: '5',
    name: 'Pizza Margherita',
    category: 'Món chính',
    price: 180000,
    status: 'available',
    isChefRecommended: false,
    createdAt: '05/10/2023',
    image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400&h=300&fit=crop',
  },
];

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'available':
      return (
        <span className="px-2 py-0.5 rounded bg-white/90 backdrop-blur-sm text-emerald-500 text-[10px] font-bold shadow-sm border border-emerald-500/20">
          Available
        </span>
      );
    case 'sold_out':
      return (
        <span className="px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold shadow-lg">
          Sold Out
        </span>
      );
    case 'unavailable':
      return (
        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold shadow-sm">
          Unavailable
        </span>
      );
    default:
      return null;
  }
};

export default function MenuManagementPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>('1');
  const [categorySort, setCategorySort] = useState('display_order');
  const [itemFilter, setItemFilter] = useState({ category: '', status: '', search: '' });
  const [itemSort, setItemSort] = useState('created_desc');

  return (
    <div className="relative flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar currentPage="menu" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#f8f7f5]">
        {/* Header */}
        <AdminHeader />

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="mx-auto max-w-[1400px] flex flex-col gap-6">
            {/* Page Title */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-[#181411] text-3xl font-black leading-tight tracking-[-0.033em]">
                  Admin: Quản lý Danh mục & Món ăn
                </h1>
                <p className="text-[#8c725f] text-base font-normal">
                  Theo đặc tả Menu Management (Categories 1.2 & Menu Items 2.2)
                </p>
              </div>
              <div className="flex gap-3">
                <button className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50 transition-all">
                  <FiEye className="text-lg" />
                  <span className="hidden sm:inline">Xem trang khách</span>
                </button>
                <button className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50 transition-all">
                  <FiClock className="text-lg" />
                  <span className="hidden sm:inline">Lịch sử</span>
                </button>
              </div>
            </div>

            {/* Two-column Layout */}
            <div className="flex gap-6 min-h-0">
              {/* Categories Sidebar */}
              <div className="w-[320px] flex flex-col gap-4 flex-shrink-0">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[#181411] font-bold text-lg">Danh sách Danh mục</h3>
                    <Link
                      to="/admin/menu/categories/new"
                      className="size-9 flex items-center justify-center rounded-lg bg-primary text-white hover:bg-[#e0650f] shadow-lg shadow-primary/20 transition-colors"
                      title="Thêm danh mục"
                    >
                      <FiPlus className="text-xl" />
                    </Link>
                  </div>
                  <div className="relative w-full">
                    <select
                      value={categorySort}
                      onChange={(e) => setCategorySort(e.target.value)}
                      className="w-full bg-white text-[#181411] text-xs font-medium border border-[#e6e2de] rounded-lg h-9 px-3 focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer hover:border-[#d1ccc7] appearance-none pr-8"
                    >
                      <option value="display_order">Sắp xếp: Thứ tự hiển thị</option>
                      <option value="name">Sắp xếp: Tên (A-Z)</option>
                      <option value="created_at">Sắp xếp: Ngày tạo</option>
                    </select>
                  </div>
                </div>

                {/* Categories List */}
                <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3 pb-10">
                  {mockCategories.map((category) => (
                    <div
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                        selectedCategory === category.id
                          ? 'bg-primary/10 border border-primary/30 shadow-sm ring-1 ring-primary/20'
                          : category.status === 'inactive'
                            ? 'bg-[#f5f2f0] border border-[#e6e2de] hover:border-[#d1ccc7] hover:bg-white opacity-80 hover:opacity-100'
                            : 'bg-white border border-[#e6e2de] hover:border-[#d1ccc7] hover:shadow-md'
                      }`}
                    >
                      {selectedCategory === category.id && (
                        <div className="absolute inset-y-0 left-0 w-1 bg-primary rounded-l-xl"></div>
                      )}
                      <div className="flex items-center gap-3 pl-2 flex-1 min-w-0">
                        <MdDragIndicator
                          className={`cursor-move text-xl ${
                            selectedCategory === category.id ? 'text-primary' : 'text-[#d1ccc7] group-hover:text-[#8c725f]'
                          }`}
                          title="Kéo để sắp xếp"
                        />
                        <div className="flex flex-col truncate">
                          <span
                            className={`font-bold text-sm leading-tight truncate ${
                              selectedCategory === category.id ? 'text-[#181411]' : 'text-[#5c4d42] group-hover:text-[#181411]'
                            }`}
                          >
                            {category.name}
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            {category.status === 'active' ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">
                                <span className="size-1.5 rounded-full bg-emerald-500"></span> Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-gray-200 text-gray-500 text-[10px] font-bold px-1.5 py-0.5 rounded">
                                <span className="size-1.5 rounded-full bg-gray-400"></span> Inactive
                              </span>
                            )}
                            <span className="text-[#8c725f] text-[10px]">{category.itemCount} món</span>
                          </div>
                          <span className="text-[#a89888] text-[10px] mt-0.5">Tạo: {category.createdAt}</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 pl-1">
                        <Link
                          to={`/admin/menu/categories/${category.id}/edit`}
                          className={`p-1.5 rounded-lg transition-colors ${
                            selectedCategory === category.id
                              ? 'text-primary hover:bg-primary/20'
                              : 'text-[#8c725f] hover:text-primary hover:bg-primary/10'
                          }`}
                          title="Chỉnh sửa"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FiEdit2 className="text-lg" />
                        </Link>
                        <button
                          className="p-1.5 rounded-lg text-[#a89888] hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Xóa"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FiTrash2 className="text-lg" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Menu Items Grid */}
              <div className="flex-1 flex flex-col bg-white rounded-2xl border border-[#e6e2de] shadow-sm overflow-hidden">
                {/* Filters */}
                <div className="p-4 border-b border-[#f0eeeb] bg-white flex flex-col gap-4 flex-shrink-0">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative flex-1 min-w-[240px] max-w-md">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a89888]" />
                      <input
                        type="text"
                        placeholder="Lọc tên món ăn (contains)..."
                        value={itemFilter.search}
                        onChange={(e) => setItemFilter({ ...itemFilter, search: e.target.value })}
                        className="h-10 w-full bg-[#f5f2f0] border border-[#e6e2de] rounded-lg pl-10 pr-4 text-sm text-[#181411] placeholder-[#a89888] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                      />
                    </div>
                    <Link to="/admin/menu/items/new" className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md transition-all">
                      <FiPlus className="text-lg" />
                      Thêm Món ăn
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <FiFilter className="text-[#a89888]" />
                      <span className="text-[#8c725f] text-sm font-medium mr-1">Lọc:</span>
                    </div>
                    <select
                      value={itemFilter.category}
                      onChange={(e) => setItemFilter({ ...itemFilter, category: e.target.value })}
                      className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary hover:border-[#d1ccc7]"
                    >
                      <option value="">Tất cả danh mục</option>
                      <option value="main">Món chính</option>
                      <option value="starter">Khai vị</option>
                    </select>
                    <select
                      value={itemFilter.status}
                      onChange={(e) => setItemFilter({ ...itemFilter, status: e.target.value })}
                      className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary hover:border-[#d1ccc7]"
                    >
                      <option value="">Tất cả trạng thái</option>
                      <option value="available">Available (Đang bán)</option>
                      <option value="sold_out">Sold out (Hết hàng)</option>
                      <option value="unavailable">Unavailable (Ngừng bán)</option>
                    </select>
                    <div className="w-px h-6 bg-[#e6e2de] mx-2 hidden md:block"></div>
                    <div className="flex items-center gap-2 md:ml-auto w-full md:w-auto">
                      <span className="text-[#8c725f] text-sm font-medium whitespace-nowrap">Xếp theo:</span>
                      <select
                        value={itemSort}
                        onChange={(e) => setItemSort(e.target.value)}
                        className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary flex-1 md:flex-none hover:border-[#d1ccc7]"
                      >
                        <option value="created_desc">Ngày tạo (Mới nhất)</option>
                        <option value="price_asc">Giá (Thấp đến cao)</option>
                        <option value="price_desc">Giá (Cao đến thấp)</option>
                        <option value="popularity">Độ phổ biến</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Items Grid */}
                <div className="flex-1 overflow-y-auto p-4 bg-[#faf9f8]">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-10">
                    {mockMenuItems.map((item) => (
                      <div
                        key={item.id}
                        className={`group bg-white border border-[#e6e2de] rounded-xl overflow-hidden hover:border-[#d1ccc7] hover:shadow-lg transition-all flex flex-col relative ${
                          item.status === 'unavailable' ? 'opacity-75' : ''
                        }`}
                      >
                        {/* Image */}
                        <div
                          className={`aspect-[4/3] bg-cover bg-center relative overflow-hidden ${
                            item.status === 'sold_out' ? 'grayscale' : 'group-hover:scale-105 transition-transform duration-500'
                          }`}
                          style={{ backgroundImage: `url("${item.image}")` }}
                        >
                          {item.status === 'sold_out' ? (
                            <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                              {getStatusBadge(item.status)}
                            </div>
                          ) : (
                            <div className="absolute top-2 left-2">{getStatusBadge(item.status)}</div>
                          )}

                          {item.isChefRecommended && (
                            <div className="absolute top-2 right-2">
                              <div
                                className="size-7 bg-primary text-white rounded-full flex items-center justify-center shadow-md border-2 border-white"
                                title="Đề xuất của đầu bếp"
                              >
                                <FiStar className="text-sm fill-current" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="p-3 flex flex-col gap-1 flex-1 relative bg-white z-10">
                          <div className="flex items-center gap-1.5">
                            <FiGrid className="text-[#a89888] text-sm" />
                            <span className="text-xs text-[#a89888] font-medium uppercase tracking-wider">{item.category}</span>
                          </div>
                          <h4 className="text-[#181411] font-bold text-sm leading-snug line-clamp-2 mb-1 mt-1">{item.name}</h4>
                          <span className="text-[10px] text-[#8c725f] mb-2 block">Ngày tạo: {item.createdAt}</span>
                          <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#f0eeeb]">
                            <span
                              className={`font-bold text-base ${
                                item.status === 'sold_out'
                                  ? 'text-[#a89888] line-through'
                                  : item.status === 'unavailable'
                                    ? 'text-[#8c725f]'
                                    : 'text-primary'
                              }`}
                            >
                              {formatPrice(item.price)}
                            </span>
                            <div className="flex gap-1">
                              <Link
                                to={`/admin/menu/items/${item.id}/edit`}
                                className="p-1.5 rounded hover:bg-[#f5f2f0] text-[#8c725f] hover:text-primary transition-colors"
                                title="Chỉnh sửa"
                              >
                                <FiEdit2 className="text-lg" />
                              </Link>
                              <button
                                className="p-1.5 rounded hover:bg-red-50 text-[#8c725f] hover:text-red-500 transition-colors"
                                title="Xóa (Soft delete)"
                              >
                                <FiTrash2 className="text-lg" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pagination */}
                <div className="p-3 border-t border-[#f0eeeb] bg-white flex justify-between items-center text-xs text-[#8c725f] flex-shrink-0">
                  <p>
                    Hiển thị <span className="text-[#181411] font-bold">1-5</span> trên{' '}
                    <span className="text-[#181411] font-bold">12</span> kết quả
                  </p>
                  <div className="flex gap-2">
                    <button
                      className="size-8 rounded border border-[#e6e2de] flex items-center justify-center hover:bg-[#f5f2f0] hover:text-[#181411] transition-colors disabled:opacity-50"
                      disabled
                    >
                      <FiChevronLeft />
                    </button>
                    <button className="size-8 rounded border border-primary bg-primary/10 text-primary font-bold flex items-center justify-center">
                      1
                    </button>
                    <button className="size-8 rounded border border-[#e6e2de] flex items-center justify-center hover:bg-[#f5f2f0] hover:text-[#181411] transition-colors">
                      2
                    </button>
                    <button className="size-8 rounded border border-[#e6e2de] flex items-center justify-center hover:bg-[#f5f2f0] hover:text-[#181411] transition-colors">
                      <FiChevronRight />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Sử dụng lại AdminSidebar giống Tables page
function AdminSidebar({ currentPage }: { currentPage: string }) {
  return (
    <aside className="hidden w-64 flex-col border-r border-[#f5f2f0] bg-white lg:flex">
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 px-2 py-2">
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 shadow-sm"
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0KmNnQcyWexA0PkWtSQz0e5rkasjrf7geHULsavU9Bs088jrlm8Z2OFYQUWhzemH8jqLPcuW8QiHNbja-d7lyiWYSPg81rfBsoR5WTNMEFpY-AJ64PRKX7XTzpeDdPAg7vH59cCgxNyImnXtJGVG7H6nHssHahGxEPKeWR8lOh7JrrtZ2hqxz7UvizLMg5ZuSg-WDbPSUWy2Z5BBSOdQmb_Xo3sOJkJcjVkQcfSPH72mGAT4uaHwK1iSUdtveb9DeaisXFKwdY0o')",
              }}
            ></div>
            <div className="flex flex-col justify-center">
              <h1 className="text-[#181411] text-base font-bold leading-normal">Smart Restaurant</h1>
              <p className="text-[#8c725f] text-xs font-normal leading-normal">Admin Panel</p>
            </div>
          </div>
          <nav className="flex flex-col gap-2 mt-4">
            <a
              href="/admin"
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0] transition-colors"
            >
              <span className="material-symbols-outlined text-[#181411]">dashboard</span>
              <p className="text-[#181411] text-sm font-medium leading-normal">Tổng quan</p>
            </a>
            <a
              href="/admin/orders"
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0] transition-colors"
            >
              <span className="material-symbols-outlined text-[#181411]">shopping_bag</span>
              <p className="text-[#181411] text-sm font-medium leading-normal">Đơn hàng</p>
              <span className="ml-auto bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">12</span>
            </a>
            <a
              href="/admin/menu"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                currentPage === 'menu' ? 'bg-primary/10' : 'hover:bg-[#f5f2f0]'
              }`}
            >
              <span className={`material-symbols-outlined ${currentPage === 'menu' ? 'text-primary' : 'text-[#181411]'}`}>
                restaurant_menu
              </span>
              <p className={`text-sm leading-normal ${currentPage === 'menu' ? 'text-primary font-bold' : 'text-[#181411] font-medium'}`}>
                Thực đơn
              </p>
            </a>
            <a
              href="/admin/tables"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                currentPage === 'tables' ? 'bg-primary/10' : 'hover:bg-[#f5f2f0]'
              }`}
            >
              <span className={`material-symbols-outlined ${currentPage === 'tables' ? 'text-primary' : 'text-[#181411]'}`}>
                qr_code_2
              </span>
              <p className={`text-sm leading-normal ${currentPage === 'tables' ? 'text-primary font-bold' : 'text-[#181411] font-medium'}`}>
                Bàn & QR
              </p>
            </a>
            <a
              href="/admin/customers"
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0] transition-colors"
            >
              <span className="material-symbols-outlined text-[#181411]">group</span>
              <p className="text-[#181411] text-sm font-medium leading-normal">Khách hàng</p>
            </a>
            <a
              href="/admin/settings"
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0] transition-colors"
            >
              <span className="material-symbols-outlined text-[#181411]">settings</span>
              <p className="text-[#181411] text-sm font-medium leading-normal">Cài đặt</p>
            </a>
          </nav>
        </div>
        <div className="p-2 border-t border-[#f5f2f0] mt-4">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#f5f2f0] transition-colors cursor-pointer">
            <div className="bg-gradient-to-br from-primary to-[#e0650f] rounded-full size-9 flex items-center justify-center text-white font-bold text-sm">
              QV
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[#181411]">Quản lý Viên</span>
              <span className="text-xs text-[#8c725f]">manager@smartresto...</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function AdminHeader() {
  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f5f2f0] bg-white px-6 py-3 sticky top-0 z-20">
      <div className="flex items-center gap-4 text-[#181411]">
        <h2 className="text-[#181411] text-lg font-bold leading-tight tracking-[-0.015em]">Admin Panel</h2>
      </div>
      <div className="flex flex-1 justify-end gap-4 items-center">
        <div className="flex gap-2">
          <button className="flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#f5f2f0] text-[#181411] hover:bg-gray-200 transition-colors">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
          </button>
        </div>
      </div>
    </header>
  );
}
