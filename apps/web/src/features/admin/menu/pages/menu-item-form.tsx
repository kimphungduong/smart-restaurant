import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiUploadCloud, FiInfo, FiHelpCircle } from 'react-icons/fi';
import { MdRecommend } from 'react-icons/md';

type MenuItemStatus = 'available' | 'sold_out' | 'unavailable';

interface MenuItemFormData {
  name: string;
  categoryId: string;
  price: number;
  prepTime: number;
  status: MenuItemStatus;
  isChefRecommended: boolean;
  description: string;
  image: File | null;
}

// Mock categories
const mockCategories = [
  { id: '1', name: 'Món khai vị', status: 'active' },
  { id: '2', name: 'Món chính', status: 'active' },
  { id: '3', name: 'Tráng miệng', status: 'active' },
  { id: '4', name: 'Đồ uống', status: 'active' },
  { id: '5', name: 'Món theo mùa', status: 'inactive' },
];

export default function MenuItemFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<MenuItemFormData>({
    name: isEditMode ? 'Phở Bò Tái Nạm' : '',
    categoryId: '2',
    price: isEditMode ? 55000 : 0,
    prepTime: 15,
    status: 'available',
    isChefRecommended: true,
    description: '',
    image: null,
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting:', formData);
    // TODO: Call API to save menu item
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
          <div className="mx-auto max-w-[1200px] flex flex-col gap-6">
            {/* Page Title */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-[#181411] text-2xl md:text-3xl font-black leading-tight tracking-[-0.033em]">
                  {isEditMode ? 'Chỉnh sửa Món ăn' : 'Tạo Món ăn mới'}
                </h1>
                <p className="text-[#8c725f] text-sm font-normal">
                  Cập nhật thông tin chi tiết món ăn theo đặc tả yêu cầu 2.1 & 2.3.
                </p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/admin/menu"
                  className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50 transition-all"
                >
                  <FiX className="text-lg" />
                  Hủy bỏ
                </Link>
                <button
                  onClick={handleSubmit}
                  className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md transition-all"
                >
                  <FiSave className="text-lg" />
                  Lưu Món ăn
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                {/* Status Section */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e6e2de]">
                  <h3 className="text-base font-bold text-[#181411] mb-4 flex items-center gap-2">
                    <span className="text-primary">⚡</span>
                    Trạng thái <span className="text-red-500 text-sm">*</span>
                  </h3>
                  <div className="flex flex-col gap-2">
                    {/* Available */}
                    <label className={`flex items-start p-3 border rounded-lg cursor-pointer hover:bg-[#faf9f8] transition-colors ${formData.status === 'available' ? 'border-emerald-500 bg-emerald-50/50' : 'border-[#e6e2de]'}`}>
                      <input type="radio" name="status" value="available" checked={formData.status === 'available'} onChange={(e) => setFormData({ ...formData, status: e.target.value as MenuItemStatus })} className="mt-1 w-4 h-4 text-emerald-500 border-gray-300 focus:ring-emerald-500" />
                      <div className="ml-3 flex flex-col">
                        <span className="font-medium text-[#181411] text-sm">Có sẵn (Available)</span>
                        <span className="text-[10px] text-[#8c725f] mt-0.5">Hiển thị và cho phép đặt hàng.</span>
                      </div>
                    </label>
                    {/* Sold Out */}
                    <label className={`flex items-start p-3 border rounded-lg cursor-pointer hover:bg-[#faf9f8] transition-colors ${formData.status === 'sold_out' ? 'border-amber-500 bg-amber-50/50' : 'border-[#e6e2de]'}`}>
                      <input type="radio" name="status" value="sold_out" checked={formData.status === 'sold_out'} onChange={(e) => setFormData({ ...formData, status: e.target.value as MenuItemStatus })} className="mt-1 w-4 h-4 text-amber-500 border-gray-300 focus:ring-amber-500" />
                      <div className="ml-3 flex flex-col">
                        <span className="font-medium text-[#181411] text-sm">Hết hàng (Sold Out)</span>
                        <span className="text-[10px] text-[#8c725f] mt-0.5">Hiển thị nhưng không thể đặt.</span>
                      </div>
                    </label>
                    {/* Unavailable */}
                    <label className={`flex items-start p-3 border rounded-lg cursor-pointer hover:bg-[#faf9f8] transition-colors ${formData.status === 'unavailable' ? 'border-gray-400 bg-gray-100/50' : 'border-[#e6e2de]'}`}>
                      <input type="radio" name="status" value="unavailable" checked={formData.status === 'unavailable'} onChange={(e) => setFormData({ ...formData, status: e.target.value as MenuItemStatus })} className="mt-1 w-4 h-4 text-gray-500 border-gray-300 focus:ring-gray-500" />
                      <div className="ml-3 flex flex-col">
                        <span className="font-medium text-[#181411] text-sm">Ngừng kinh doanh</span>
                        <span className="text-[10px] text-[#8c725f] mt-0.5">Ẩn khỏi menu khách hàng.</span>
                      </div>
                    </label>
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex gap-2">
                    <FiInfo className="text-blue-600 shrink-0 text-base mt-0.5" />
                    <p className="text-[10px] text-blue-800">Nếu danh mục bị tắt (Inactive), món này sẽ tự động ẩn.</p>
                  </div>
                </div>

                {/* Image Upload */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e6e2de]">
                  <h3 className="text-base font-bold text-[#181411] mb-4">🖼️ Hình ảnh</h3>
                  <div className="relative w-full aspect-square bg-[#faf9f8] rounded-xl overflow-hidden border-2 border-dashed border-[#e6e2de] hover:border-primary transition-colors group cursor-pointer flex flex-col items-center justify-center text-center p-4">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <>
                        <FiUploadCloud className="text-3xl text-primary mb-2" />
                        <p className="text-[#181411] font-medium text-sm">Kéo thả hoặc nhấn để chọn</p>
                        <p className="text-[#8c725f] text-[10px] mt-1">PNG, JPG, WEBP (Max 5MB)</p>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="lg:col-span-8">
                <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm border border-[#e6e2de]">
                  <h3 className="text-lg font-bold text-[#181411] mb-5 pb-4 border-b border-[#f0eeeb]">Thông tin chi tiết</h3>
                  <div className="flex flex-col gap-5">
                    {/* Name */}
                    <div>
                      <label className="text-[#181411] text-sm font-semibold mb-2 block">Tên món <span className="text-red-500">*</span></label>
                      <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Ví dụ: Phở Bò Đặc Biệt" required minLength={2} maxLength={80} className="w-full rounded-lg text-[#181411] border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 px-4 text-sm" />
                      <p className="text-[10px] text-[#8c725f] mt-1">2 - 80 ký tự.</p>
                    </div>
                    {/* Category & Price */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[#181411] text-sm font-semibold mb-2 block">Danh mục <span className="text-red-500">*</span></label>
                        <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} required className="w-full rounded-lg text-[#181411] border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 px-4 text-sm">
                          <option value="" disabled>Chọn danh mục</option>
                          {mockCategories.map((cat) => (
                            <option key={cat.id} value={cat.id} className={cat.status === 'inactive' ? 'text-red-400' : ''}>
                              {cat.name} {cat.status === 'inactive' ? '(Ẩn)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[#181411] text-sm font-semibold mb-2 block">Giá bán <span className="text-red-500">*</span></label>
                        <div className="relative">
                          <input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} placeholder="0" required min={0.01} max={999999} className="w-full rounded-lg text-[#181411] border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 pl-4 pr-14 text-sm font-mono" />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c725f] text-xs bg-gray-100 px-2 py-0.5 rounded">VNĐ</span>
                        </div>
                      </div>
                    </div>
                    {/* Prep Time & Chef */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[#181411] text-sm font-semibold mb-2 flex items-center gap-1">
                          Thời gian chuẩn bị <FiHelpCircle className="text-[#8c725f] text-xs" />
                        </label>
                        <div className="relative">
                          <input type="number" value={formData.prepTime} onChange={(e) => setFormData({ ...formData, prepTime: Number(e.target.value) })} min={0} max={240} className="w-full rounded-lg text-[#181411] border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 pl-4 pr-14 text-sm font-mono" />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c725f] text-xs bg-gray-100 px-2 py-0.5 rounded">Phút</span>
                        </div>
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-3 p-3 border border-[#e6e2de] rounded-lg cursor-pointer hover:bg-primary/5 transition-colors w-full h-11">
                          <input type="checkbox" checked={formData.isChefRecommended} onChange={(e) => setFormData({ ...formData, isChefRecommended: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                          <span className="text-sm font-medium text-[#181411] flex items-center gap-1">
                            <MdRecommend className="text-primary" /> Đề xuất đầu bếp
                          </span>
                        </label>
                      </div>
                    </div>
                    {/* Description */}
                    <div>
                      <label className="text-[#181411] text-sm font-semibold mb-2 block">Mô tả <span className="text-[#8c725f] font-normal">(Tùy chọn)</span></label>
                      <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Nhập mô tả về thành phần, hương vị..." className="w-full rounded-lg text-[#181411] border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px] p-3 text-sm resize-y" />
                    </div>
                  </div>
                </div>
              </div>
            </form>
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
