import { useEffect, useState } from 'react';
import { FiAlertTriangle, FiSave, FiX } from 'react-icons/fi';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { apiClient } from '@/services/api-client';

interface CategoryFormData {
  name: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
}

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.categories.root },
  { label: 'Danh mục', href: paths.dashboard.management.categories.list },
  { label: 'Chỉnh sửa' },
];

export default function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    displayOrder: 0,
    isActive: true,
  });

  const [nameLength, setNameLength] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const fetchCategory = async () => {
        try {
          setLoading(true);
          const data = await apiClient.getCategory(id);
          setFormData({
            name: data.name,
            description: data.description || '',
            displayOrder: data.displayOrder,
            isActive: data.status === 'active',
          });
          setNameLength(data.name.length);
        } catch (err: any) {
          setError(err.message || 'Không thể tải thông tin danh mục');
        } finally {
          setLoading(false);
        }
      };
      fetchCategory();
    }
  }, [id]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, name: value });
    setNameLength(value.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        displayOrder: formData.displayOrder,
        status: formData.isActive ? 'active' : 'inactive',
      };

      await apiClient.updateCategory(id!, payload);
      navigate(paths.dashboard.management.categories.list);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Đã xảy ra lỗi khi lưu danh mục';
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Page title="Chỉnh sửa danh mục">
        <PageHeader title="Chỉnh sửa danh mục" breadcrumbs={breadcrumbs} />
        <div className="p-8 text-center text-[#8c725f]">Đang tải dữ liệu...</div>
      </Page>
    );
  }

  return (
    <Page title="Chỉnh sửa danh mục">
      <PageHeader title="Chỉnh sửa danh mục" breadcrumbs={breadcrumbs} />
      <div className="p-4">
        <div className="mx-auto max-w-2xl flex flex-col gap-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-sm border border-[#e6e2de] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#f0eeeb] flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#181411]">Chỉnh sửa Danh mục</h3>
              <Link
                to={paths.dashboard.management.categories.list}
                className="text-[#8c725f] hover:text-[#181411] p-2 rounded-lg hover:bg-gray-100"
              >
                <FiX className="text-lg" />
              </Link>
            </div>

            <div className="p-5 md:p-6 space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-[#181411]">
                    Tên danh mục <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-[#8c725f]">{nameLength}/50</span>
                </div>
                <input
                  type="text"
                  value={formData.name}
                  onChange={handleNameChange}
                  placeholder="Nhập tên danh mục (2-50 ký tự)"
                  required
                  minLength={2}
                  maxLength={50}
                  className="w-full px-4 py-3 rounded-lg border border-[#e6e2de] text-[#181411] placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary text-sm"
                />
                <p className="text-[10px] text-[#8c725f] mt-1">Tên phải duy nhất trong hệ thống.</p>
              </div>

              <div>
                <label className="text-sm font-bold text-[#181411] mb-2 block">
                  Mô tả <span className="text-[#8c725f] font-normal">(Tùy chọn)</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả ngắn gọn về nhóm món ăn này..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg border border-[#e6e2de] text-[#181411] placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-bold text-[#181411] mb-2 block">
                    Thứ tự hiển thị
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({ ...formData, displayOrder: Number(e.target.value) })
                    }
                    min={0}
                    className="w-full px-4 py-3 rounded-lg border border-[#e6e2de] text-[#181411] focus:border-primary focus:ring-1 focus:ring-primary text-sm"
                  />
                  <p className="text-[10px] text-[#8c725f] mt-1">Số nhỏ hơn hiển thị trước.</p>
                </div>
                <div>
                  <label className="text-sm font-bold text-[#181411] mb-2 block">Trạng thái</label>
                  <div className="flex items-center gap-3 h-[50px]">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                      <span className="ml-3 text-sm font-medium text-[#181411]">
                        {formData.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {!formData.isActive && (
                <div className="rounded-lg bg-orange-50 border border-orange-200 p-4 flex gap-3">
                  <FiAlertTriangle className="text-orange-600 shrink-0 text-lg mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-orange-900">Cảnh báo</h4>
                    <p className="text-xs text-orange-800 mt-1">
                      Khi Inactive, tất cả món ăn trong danh mục này sẽ ẩn khỏi menu khách hàng.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-4 bg-gray-50 border-t border-[#e6e2de] flex flex-col sm:flex-row items-center justify-end gap-3">
              <Link
                to={paths.dashboard.management.categories.list}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-[#181411] font-semibold text-sm hover:bg-gray-100 text-center"
              >
                Hủy bỏ
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-primary hover:bg-[#e0650f] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <FiSave className="text-lg" />
                )}
                Lưu Danh mục
              </button>
            </div>
          </form>

          <p className="text-center text-xs text-[#8c725f]">
            Mã danh mục sẽ được hệ thống tạo tự động.
          </p>
        </div>
      </div>
    </Page>
  );
}
