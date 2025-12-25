import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiAlertTriangle } from 'react-icons/fi';

interface CategoryFormData {
  name: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
}

export default function CategoryFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<CategoryFormData>({
    name: isEditMode ? 'Món chính' : '',
    description: '',
    displayOrder: 0,
    isActive: true,
  });

  const [nameLength, setNameLength] = useState(isEditMode ? 9 : 0);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, name: value });
    setNameLength(value.length);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting:', formData);
    // TODO: Call API to save category
    navigate('/admin/menu');
  };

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
          <div className="mx-auto max-w-2xl flex flex-col gap-6">
            {/* Page Title */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-[#181411] text-2xl md:text-3xl font-black leading-tight tracking-[-0.033em]">
                  {isEditMode ? 'Chỉnh sửa Danh mục' : 'Tạo Danh mục mới'}
                </h1>
                <p className="text-[#8c725f] text-sm font-normal">
                  Cập nhật thông tin theo đặc tả hệ thống (SRS 1.1 & 1.3)
                </p>
              </div>
            </div>

            {/* Form Card */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-[#e6e2de] overflow-hidden">
              {/* Form Header */}
              <div className="px-5 py-4 border-b border-[#f0eeeb] flex justify-between items-center">
                <h3 className="text-lg font-bold text-[#181411]">Thông tin Danh mục</h3>
                <Link to="/admin/menu" className="text-[#8c725f] hover:text-[#181411] p-2 rounded-lg hover:bg-gray-100">
                  <FiX className="text-lg" />
                </Link>
              </div>

              {/* Form Body */}
              <div className="p-5 md:p-6 space-y-6">
                {/* Name Field */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-bold text-[#181411]">Tên danh mục <span className="text-red-500">*</span></label>
                    <span className="text-xs text-[#8c725f]">{nameLength}/50</span>
                  </div>
                  <input type="text" value={formData.name} onChange={handleNameChange} placeholder="Nhập tên danh mục (2-50 ký tự)" required minLength={2} maxLength={50} className="w-full px-4 py-3 rounded-lg border border-[#e6e2de] text-[#181411] placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary text-sm" />
                  <p className="text-[10px] text-[#8c725f] mt-1">Tên phải duy nhất trong hệ thống.</p>
                </div>

                {/* Description Field */}
                <div>
                  <label className="text-sm font-bold text-[#181411] mb-2 block">Mô tả <span className="text-[#8c725f] font-normal">(Tùy chọn)</span></label>
                  <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Mô tả ngắn gọn về nhóm món ăn này..." rows={3} className="w-full px-4 py-3 rounded-lg border border-[#e6e2de] text-[#181411] placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none" />
                </div>

                {/* Display Order & Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-bold text-[#181411] mb-2 block">Thứ tự hiển thị</label>
                    <input type="number" value={formData.displayOrder} onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })} placeholder="0" min={0} className="w-full px-4 py-3 rounded-lg border border-[#e6e2de] text-[#181411] focus:border-primary focus:ring-1 focus:ring-primary text-sm" />
                    <p className="text-[10px] text-[#8c725f] mt-1">Số nhỏ hơn hiển thị trước.</p>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[#181411] mb-2 block">Trạng thái</label>
                    <div className="flex items-center gap-3 h-[50px]">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} className="sr-only peer" />
                        <div className="w-12 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        <span className="ml-3 text-sm font-medium text-[#181411]">{formData.isActive ? 'Active' : 'Inactive'}</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Warning Box */}
                {!formData.isActive && (
                  <div className="rounded-lg bg-orange-50 border border-orange-200 p-4 flex gap-3">
                    <FiAlertTriangle className="text-orange-600 shrink-0 text-lg mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-orange-900">Cảnh báo</h4>
                      <p className="text-xs text-orange-800 mt-1">Khi Inactive, tất cả món ăn trong danh mục này sẽ ẩn khỏi menu khách hàng.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Form Footer */}
              <div className="px-5 py-4 bg-gray-50 border-t border-[#e6e2de] flex flex-col sm:flex-row items-center justify-end gap-3">
                <Link to="/admin/menu" className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-[#181411] font-semibold text-sm hover:bg-gray-100 text-center">Hủy bỏ</Link>
                <button type="submit" className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-primary hover:bg-[#e0650f] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2">
                  <FiSave className="text-lg" /> Lưu Danh mục
                </button>
              </div>
            </form>

            <p className="text-center text-xs text-[#8c725f]">Mã danh mục sẽ được hệ thống tạo tự động.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

function AdminSidebar({ currentPage }: { currentPage: string }) {
  return (
    <aside className="hidden w-64 flex-col border-r border-[#f5f2f0] bg-white lg:flex">
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 px-2 py-2">
            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 shadow-sm" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0KmNnQcyWexA0PkWtSQz0e5rkasjrf7geHULsavU9Bs088jrlm8Z2OFYQUWhzemH8jqLPcuW8QiHNbja-d7lyiWYSPg81rfBsoR5WTNMEFpY-AJ64PRKX7XTzpeDdPAg7vH59cCgxNyImnXtJGVG7H6nHssHahGxEPKeWR8lOh7JrrtZ2hqxz7UvizLMg5ZuSg-WDbPSUWy2Z5BBSOdQmb_Xo3sOJkJcjVkQcfSPH72mGAT4uaHwK1iSUdtveb9DeaisXFKwdY0o')" }}></div>
            <div className="flex flex-col justify-center">
              <h1 className="text-[#181411] text-base font-bold">Smart Restaurant</h1>
              <p className="text-[#8c725f] text-xs">Admin Panel</p>
            </div>
          </div>
          <nav className="flex flex-col gap-2 mt-4">
            <a href="/admin" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0]"><span className="material-symbols-outlined text-[#181411]">dashboard</span><p className="text-[#181411] text-sm font-medium">Tổng quan</p></a>
            <a href="/admin/orders" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0]"><span className="material-symbols-outlined text-[#181411]">shopping_bag</span><p className="text-[#181411] text-sm font-medium">Đơn hàng</p><span className="ml-auto bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">12</span></a>
            <a href="/admin/menu" className={`flex items-center gap-3 px-3 py-2 rounded-xl ${currentPage === 'menu' ? 'bg-primary/10' : 'hover:bg-[#f5f2f0]'}`}><span className={`material-symbols-outlined ${currentPage === 'menu' ? 'text-primary' : 'text-[#181411]'}`}>restaurant_menu</span><p className={`text-sm ${currentPage === 'menu' ? 'text-primary font-bold' : 'text-[#181411] font-medium'}`}>Thực đơn</p></a>
            <a href="/admin/tables" className={`flex items-center gap-3 px-3 py-2 rounded-xl ${currentPage === 'tables' ? 'bg-primary/10' : 'hover:bg-[#f5f2f0]'}`}><span className={`material-symbols-outlined ${currentPage === 'tables' ? 'text-primary' : 'text-[#181411]'}`}>qr_code_2</span><p className={`text-sm ${currentPage === 'tables' ? 'text-primary font-bold' : 'text-[#181411] font-medium'}`}>Bàn & QR</p></a>
            <a href="/admin/customers" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0]"><span className="material-symbols-outlined text-[#181411]">group</span><p className="text-[#181411] text-sm font-medium">Khách hàng</p></a>
            <a href="/admin/settings" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0]"><span className="material-symbols-outlined text-[#181411]">settings</span><p className="text-[#181411] text-sm font-medium">Cài đặt</p></a>
          </nav>
        </div>
        <div className="p-2 border-t border-[#f5f2f0] mt-4">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#f5f2f0] cursor-pointer">
            <div className="bg-gradient-to-br from-primary to-[#e0650f] rounded-full size-9 flex items-center justify-center text-white font-bold text-sm">QV</div>
            <div className="flex flex-col"><span className="text-sm font-bold text-[#181411]">Quản lý Viên</span><span className="text-xs text-[#8c725f]">manager@smartresto...</span></div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function AdminHeader() {
  return (
    <header className="flex items-center justify-between border-b border-[#f5f2f0] bg-white px-6 py-3 sticky top-0 z-20">
      <h2 className="text-[#181411] text-lg font-bold">Admin Panel</h2>
      <button className="flex size-10 items-center justify-center rounded-xl bg-[#f5f2f0] text-[#181411] hover:bg-gray-200">
        <span className="material-symbols-outlined text-[20px]">notifications</span>
      </button>
    </header>
  );
}
