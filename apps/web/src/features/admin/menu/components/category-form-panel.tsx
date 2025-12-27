import { useState, useEffect } from 'react';
import { apiClient } from '@/services/api-client';

interface CategoryFormPanelProps {
  categoryId?: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

interface CategoryFormData {
  name: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
}

export default function CategoryFormPanel({ categoryId, onClose, onSuccess }: CategoryFormPanelProps) {
  const isEditMode = !!categoryId;

  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    displayOrder: 0,
    isActive: true,
  });

  const [nameLength, setNameLength] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const initForm = async () => {
      try {
        setInitLoading(true);
        if (isEditMode && categoryId) {
          // Edit mode: load existing category
          const data = await apiClient.getCategory(categoryId);
          setFormData({
            name: data.name,
            description: data.description || '',
            displayOrder: data.displayOrder,
            isActive: data.status === 'active',
          });
          setNameLength(data.name.length);
        } else {
          // Create mode: auto-fill displayOrder
          const categories = await apiClient.getCategories();
          const maxOrder = categories.reduce((max: number, cat: any) => Math.max(max, cat.displayOrder || 0), 0);
          setFormData(prev => ({ ...prev, displayOrder: maxOrder + 1 }));
        }
      } catch (err: any) {
        if (isEditMode) {
          setError(err.message || 'Không thể tải thông tin danh mục');
        }
      } finally {
        setInitLoading(false);
      }
    };
    initForm();
  }, [isEditMode, categoryId]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, name: value });
    setNameLength(value.length);
    if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation
    const errors: Record<string, string> = {};
    const name = formData.name.trim();
    if (!name) errors.name = 'Bắt buộc, 2-50 ký tự';
    else if (name.length < 2 || name.length > 50) errors.name = 'Tên danh mục phải từ 2-50 ký tự';
    
    if (formData.displayOrder < 0 || !Number.isInteger(formData.displayOrder)) {
      errors.displayOrder = 'Phải là số nguyên không âm (≥0)';
    }
    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    
    setError(null);
    setFieldErrors({});
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        displayOrder: formData.displayOrder,
        status: formData.isActive ? 'active' : 'inactive',
      };

      if (isEditMode && categoryId) {
        await apiClient.updateCategory(categoryId, payload);
      } else {
        await apiClient.createCategory(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Đã xảy ra lỗi khi lưu danh mục';
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm transition-opacity duration-300">
      <div className="relative w-full max-w-[500px] bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#e6dfdb] bg-white shrink-0 z-10">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#181411]">
              {isEditMode ? 'Chỉnh sửa Danh mục' : 'Tạo Danh mục mới'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Quản lý thông tin danh mục món ăn
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
            type="button"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-[#f8f7f5]">
          {initLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                  <svg className="w-5 h-5 text-red-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-600 flex-1">{error}</p>
                </div>
              )}

              {/* Category Name */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-[#181411]">
                    Tên danh mục <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-gray-500">{nameLength}/50</span>
                </div>
                <input
                  autoFocus
                  type="text"
                  value={formData.name}
                  onChange={handleNameChange}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (!val) setFieldErrors(prev => ({ ...prev, name: 'Bắt buộc, 2-50 ký tự' }));
                    else if (val.length < 2 || val.length > 50) setFieldErrors(prev => ({ ...prev, name: 'Tên danh mục phải từ 2-50 ký tự' }));
                  }}
                  placeholder="Nhập tên danh mục (2-50 ký tự)"
                  className={`w-full rounded-xl border ${fieldErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-[#e6dfdb] focus:border-primary focus:ring-primary'} bg-white h-12 px-4 text-[#181411] placeholder-gray-400 focus:outline-none focus:ring-1 transition-all`}
                />
                {fieldErrors.name ? (
                  <p className="text-xs text-red-500">{fieldErrors.name}</p>
                ) : (
                  <p className="text-xs text-gray-500">Tên phải duy nhất trong hệ thống.</p>
                )}
              </div>

              {/* Description */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-[#181411]">
                  Mô tả <span className="text-gray-400 font-normal text-xs ml-1">(Tùy chọn)</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả ngắn gọn về nhóm món ăn này..."
                  rows={3}
                  className="w-full rounded-xl border border-[#e6dfdb] bg-white p-4 text-[#181411] placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                />
              </div>

              {/* Display Order & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[#181411]">Thứ tự hiển thị</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => {
                      setFormData({ ...formData, displayOrder: Number(e.target.value) });
                      if (fieldErrors.displayOrder) setFieldErrors(prev => ({ ...prev, displayOrder: '' }));
                    }}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val < 0 || !Number.isInteger(val)) {
                        setFieldErrors(prev => ({ ...prev, displayOrder: 'Phải là số nguyên không âm (≥0)' }));
                      }
                    }}
                    min={0}
                    className={`w-full rounded-xl border ${fieldErrors.displayOrder ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-[#e6dfdb] focus:border-primary focus:ring-primary'} bg-white h-12 px-4 text-[#181411] focus:outline-none focus:ring-1 transition-all`}
                  />
                  {fieldErrors.displayOrder ? (
                    <p className="text-xs text-red-500">{fieldErrors.displayOrder}</p>
                  ) : (
                    <p className="text-xs text-gray-500">Số nhỏ hơn hiển thị trước.</p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[#181411]">Trạng thái</label>
                  <div className="flex items-center gap-3 h-12 px-4 bg-white rounded-xl border border-[#e6dfdb]">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                    <span className="text-sm font-medium text-[#181411]">{formData.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
              </div>

              {/* Warning for Inactive */}
              {!formData.isActive && (
                <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 flex gap-3">
                  <svg className="w-5 h-5 text-orange-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-bold text-orange-900">Cảnh báo</h4>
                    <p className="text-xs text-orange-800 mt-1">Khi Inactive, tất cả món ăn trong danh mục này sẽ ẩn khỏi menu khách hàng.</p>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#e6dfdb] bg-white flex justify-end gap-3 shrink-0 z-10">
          <button
            type="button"
            onClick={onClose}
            className="px-5 h-11 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            disabled={loading}
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="px-6 h-11 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all flex items-center gap-2 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Đang lưu...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Lưu Danh mục
              </>
            )}
          </button>
        </div>
      </div>

      {/* Custom CSS for animation */}
      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
