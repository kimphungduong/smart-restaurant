import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiInfo, FiHelpCircle } from 'react-icons/fi';
import { MdRecommend } from 'react-icons/md';
import { apiClient } from '@/services/api-client';
import CloudinaryUpload from '@/components/cloudinary-upload';

type MenuItemStatus = 'available' | 'sold_out' | 'unavailable';

interface MenuItemFormData {
  name: string;
  categoryId: string;
  price: number;
  prepTime: number;
  status: MenuItemStatus;
  isChefRecommended: boolean;
  description: string;
  photos: string[]; // Array of photo URLs
  primaryPhotoIndex: number;
  modifierGroupIds: string[]; // Attached modifier groups
}

export default function MenuItemFormContent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [categories, setCategories] = useState<any[]>([]);
  const [allModifierGroups, setAllModifierGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<MenuItemFormData>({
    name: '',
    categoryId: '',
    price: 0,
    prepTime: 15,
    status: 'available',
    isChefRecommended: false,
    description: '',
    photos: [],
    primaryPhotoIndex: 0,
    modifierGroupIds: [],
  });

  useEffect(() => {
    const initData = async () => {
      try {
        setInitLoading(true);
        // Load categories and modifier groups
        const [cats, modGroups] = await Promise.all([
          apiClient.getCategories('name', 'ASC'),
          apiClient.getModifierGroups(),
        ]);
        setCategories(cats);
        setAllModifierGroups(modGroups);

        // If edit mode or default category needed
        if (isEditMode && id) {
          const item = await apiClient.getMenuItem(id);
          // Get photos for this item
          let photos: string[] = [];
          let primaryIndex = 0;
          try {
            const photoList = await apiClient.getItemPhotos(id);
            if (photoList && photoList.length > 0) {
              photos = photoList.map((p: any) => p.url);
              primaryIndex = photoList.findIndex((p: any) => p.isPrimary) || 0;
            } else if (item.imageUrl) {
              photos = [item.imageUrl];
            }
          } catch {
            if (item.imageUrl) photos = [item.imageUrl];
          }
          
          // Get attached modifier groups
          let modifierGroupIds: string[] = [];
          try {
            const attachedGroups = await apiClient.getItemModifierGroups(id);
            modifierGroupIds = attachedGroups.map((g: any) => g.id);
          } catch {
            // No modifiers attached
          }
          
          setFormData({
            name: item.name,
            categoryId: item.categoryId,
            price: Number(item.price),
            prepTime: item.prepTimeMinutes || 0,
            status: item.status as MenuItemStatus,
            isChefRecommended: item.isChefRecommended,
            description: item.description || '',
            photos,
            primaryPhotoIndex: primaryIndex,
            modifierGroupIds,
          });
        } else if (cats.length > 0) {
          setFormData(prev => ({ ...prev, categoryId: cats[0].id }));
        }
      } catch (err: any) {
        setError(err.message || 'Lỗi tải dữ liệu');
      } finally {
        setInitLoading(false);
      }
    };
    initData();
  }, [isEditMode, id]);



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation before submit
    const errors: Record<string, string> = {};
    const name = formData.name.trim();
    if (!name) errors.name = 'Bắt buộc, 2-80 ký tự';
    else if (name.length < 2 || name.length > 80) errors.name = 'Tên món phải từ 2-80 ký tự';
    
    if (!formData.price || formData.price <= 0) errors.price = 'Phải là số dương (0.01 - 999,999)';
    else if (formData.price > 999999) errors.price = 'Tối đa 999,999 VNĐ';
    
    if (!formData.categoryId) errors.categoryId = 'Vui lòng chọn danh mục';
    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    
    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const payload = {
        name: formData.name,
        categoryId: formData.categoryId,
        price: formData.price,
        prepTimeMinutes: formData.prepTime,
        status: formData.status,
        isChefRecommended: formData.isChefRecommended,
        description: formData.description,
        imageUrl: formData.photos[formData.primaryPhotoIndex] || formData.photos[0] || '',
      };
      
      console.log('DEBUG: Submitting Payload:', payload);

      let savedItemId: string;
      
      if (isEditMode && id) {
        await apiClient.updateMenuItem(id, payload);
        savedItemId = id;
      } else {
        const createdItem = await apiClient.createMenuItem(payload);
        savedItemId = createdItem.id;
      }
      
      // Sync photos to Photos API (Requirement 3.1 & 3.2)
      // Get existing photos to compare
      let existingPhotoUrls: string[] = [];
      if (isEditMode && savedItemId) {
        try {
          const existingPhotos = await apiClient.getItemPhotos(savedItemId);
          existingPhotoUrls = existingPhotos.map((p: any) => p.url);
          
          // Remove photos that are no longer in current list
          for (const existingPhoto of existingPhotos) {
            if (!formData.photos.includes(existingPhoto.url)) {
              await apiClient.removeItemPhoto(savedItemId, existingPhoto.id);
            }
          }
        } catch (e) {
          // No existing photos, continue
        }
      }
      
      // Only add NEW photos that don't already exist in database
      for (let i = 0; i < formData.photos.length; i++) {
        const photoUrl = formData.photos[i];
        const isPrimary = i === formData.primaryPhotoIndex;
        
        // Skip if photo already exists in database
        if (existingPhotoUrls.includes(photoUrl)) {
          // Just update primary status if needed
          if (isPrimary) {
            try {
              const existingPhotos = await apiClient.getItemPhotos(savedItemId);
              const existingPhoto = existingPhotos.find((p: any) => p.url === photoUrl);
              if (existingPhoto && !existingPhoto.isPrimary) {
                await apiClient.setItemPhotoPrimary(savedItemId, existingPhoto.id);
              }
            } catch (e) {
              console.warn('Set primary warning:', e);
            }
          }
          continue;
        }
        
        // Add new photo
        try {
          await apiClient.addItemPhoto(savedItemId, { url: photoUrl, isPrimary });
        } catch (e) {
          console.warn('Photo add warning:', e);
        }
      }
      
      // Sync modifier groups attachment (Requirement 4.3)
      if (formData.modifierGroupIds.length > 0) {
        try {
          await apiClient.attachModifierGroups(savedItemId, formData.modifierGroupIds);
        } catch (e) {
          console.warn('Modifier attach warning:', e);
        }
      }
      
      console.log('DEBUG: Navigating with CategoryID:', payload.categoryId);
      navigate('/admin/menu', { state: { categoryId: payload.categoryId } });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Lỗi lưu món ăn';
      console.log('Error response:', msg); // Debug
      
      // Helper function to extract error string from validation object
      const extractErrorString = (obj: any): string => {
        if (typeof obj === 'string') return obj;
        if (obj?.constraints) {
          return Object.values(obj.constraints).join(', ');
        }
        if (typeof obj === 'object') {
          // Try to find constraints nested in object values
          const messages: string[] = [];
          for (const val of Object.values(obj)) {
            if (typeof val === 'string') {
              messages.push(val);
            } else if (typeof val === 'object' && val !== null) {
              const nested = extractErrorString(val);
              if (nested) messages.push(nested);
            }
          }
          return messages.join('; ') || JSON.stringify(obj);
        }
        return String(obj);
      };
      
      let errorMessage: string;
      
      if (Array.isArray(msg)) {
        // Handle array of validation errors
        const errors = msg.map(item => extractErrorString(item)).filter(Boolean);
        errorMessage = errors.join('; ') || 'Dữ liệu không hợp lệ';
      } else if (typeof msg === 'object' && msg !== null) {
        errorMessage = extractErrorString(msg);
      } else {
        errorMessage = String(msg);
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (initLoading) {
    return <div className="p-8 text-center text-[#8c725f]">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-[1200px] flex flex-col gap-6">
        {/* Page Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-[#181411] text-2xl md:text-3xl font-black pb-2">{isEditMode ? 'Chỉnh sửa Món ăn' : 'Tạo Món ăn mới'}</h1>
            <p className="text-[#8c725f] text-sm">Cập nhật thông tin chi tiết món ăn</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/menu" className="flex h-10 items-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold hover:bg-gray-50"><FiX className="text-lg" />Hủy bỏ</Link>
            <button onClick={handleSubmit} disabled={loading} className="flex h-10 items-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md disabled:opacity-75">
              {loading ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> : <FiSave className="text-lg" />}
              Lưu Món ăn
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Status & Image */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Status */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e6e2de]">
              <h3 className="text-base font-bold text-[#181411] mb-4">⚡ Trạng thái <span className="text-red-500 text-sm">*</span></h3>
              <div className="flex flex-col gap-2">
                {(['available', 'sold_out', 'unavailable'] as MenuItemStatus[]).map((status) => (
                  <label key={status} className={`flex items-start p-3 border rounded-lg cursor-pointer hover:bg-[#faf9f8] ${formData.status === status ? (status === 'available' ? 'border-emerald-500 bg-emerald-50/50' : status === 'sold_out' ? 'border-amber-500 bg-amber-50/50' : 'border-gray-400 bg-gray-100/50') : 'border-[#e6e2de]'}`}>
                    <input type="radio" name="status" value={status} checked={formData.status === status} onChange={(e) => setFormData({ ...formData, status: e.target.value as MenuItemStatus })} className="mt-1 w-4 h-4" />
                    <div className="ml-3">
                      <span className="font-medium text-[#181411] text-sm">{status === 'available' ? 'Có sẵn' : status === 'sold_out' ? 'Hết hàng' : 'Ngừng kinh doanh'}</span>
                      <span className="text-[10px] text-[#8c725f] block mt-0.5">{status === 'available' ? 'Hiển thị và cho phép đặt.' : status === 'sold_out' ? 'Hiển thị nhưng không thể đặt.' : 'Ẩn khỏi menu.'}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex gap-2">
                <FiInfo className="text-blue-600 shrink-0 text-base mt-0.5" />
                <p className="text-[10px] text-blue-800">Nếu danh mục bị tắt, món này sẽ tự động ẩn.</p>
              </div>
            </div>

            {/* Image Upload with Cloudinary */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e6e2de]">
              <h3 className="text-base font-bold text-[#181411] mb-4">🖼️ Hình ảnh</h3>
              <CloudinaryUpload
                value={formData.photos}
                onChange={(photos) => setFormData(prev => ({ ...prev, photos }))}
                primaryIndex={formData.primaryPhotoIndex}
                onPrimaryChange={(index) => setFormData(prev => ({ ...prev, primaryPhotoIndex: index }))}
                maxFiles={5}
                maxSizeMB={5}
              />
            </div>
          </div>

          {/* Right Column - Form Details */}
          <div className="lg:col-span-7">
            <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm border border-[#e6e2de]">
              <h3 className="text-lg font-bold text-[#181411] mb-5 pb-4 border-b border-[#f0eeeb]">Thông tin chi tiết</h3>
              <div className="flex flex-col gap-5">
                <div>
                  <label className="text-[#181411] text-sm font-semibold mb-2 block">Tên món <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: '' }));
                    }} 
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (!val) setFieldErrors(prev => ({ ...prev, name: 'Bắt buộc, 2-80 ký tự' }));
                      else if (val.length < 2 || val.length > 80) setFieldErrors(prev => ({ ...prev, name: 'Tên món phải từ 2-80 ký tự' }));
                    }}
                    placeholder="Ví dụ: Phở Bò Đặc Biệt" 
                    className={`w-full rounded-lg border ${fieldErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-[#e6e2de] focus:border-primary focus:ring-primary'} focus:ring-1 h-11 px-4 text-sm`} 
                  />
                  {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#181411] text-sm font-semibold mb-2 block">Danh mục <span className="text-red-500">*</span></label>
                    <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} required className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 px-4 text-sm">
                      <option value="" disabled>Chọn danh mục</option>
                      {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name} {cat.status === 'inactive' ? '(Ẩn)' : ''}</option>)}
                    </select>
                    {categories.length === 0 && <p className="text-xs text-red-500 mt-1">Vui lòng tạo danh mục trước.</p>}
                  </div>
                  <div>
                    <label className="text-[#181411] text-sm font-semibold mb-2 block">Giá bán <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={formData.price} 
                        onChange={(e) => {
                          setFormData({ ...formData, price: Number(e.target.value) });
                          if (fieldErrors.price) setFieldErrors(prev => ({ ...prev, price: '' }));
                        }} 
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (!val || val <= 0) setFieldErrors(prev => ({ ...prev, price: 'Phải là số dương (0.01 - 999,999)' }));
                          else if (val > 999999) setFieldErrors(prev => ({ ...prev, price: 'Tối đa 999,999 VNĐ' }));
                        }}
                        className={`w-full rounded-lg border ${fieldErrors.price ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-[#e6e2de] focus:border-primary focus:ring-primary'} focus:ring-1 h-11 pl-4 pr-14 text-sm font-mono`} 
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c725f] text-xs bg-gray-100 px-2 py-0.5 rounded">VNĐ</span>
                    </div>
                    {fieldErrors.price && <p className="text-red-500 text-xs mt-1">{fieldErrors.price}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#181411] text-sm font-semibold mb-2 flex items-center gap-1">Thời gian chuẩn bị <FiHelpCircle className="text-[#8c725f] text-xs" /></label>
                    <div className="relative">
                      <input type="number" value={formData.prepTime} onChange={(e) => setFormData({ ...formData, prepTime: Number(e.target.value) })} min={0} max={240} className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 pl-4 pr-14 text-sm font-mono" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c725f] text-xs bg-gray-100 px-2 py-0.5 rounded">Phút</span>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-3 p-3 border border-[#e6e2de] rounded-lg cursor-pointer hover:bg-primary/5 w-full h-11">
                      <input type="checkbox" checked={formData.isChefRecommended} onChange={(e) => setFormData({ ...formData, isChefRecommended: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                      <span className="text-sm font-medium text-[#181411] flex items-center gap-1"><MdRecommend className="text-primary" /> Đề xuất đầu bếp</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="text-[#181411] text-sm font-semibold mb-2 block">Mô tả <span className="text-[#8c725f] font-normal">(Tùy chọn)</span></label>
                  <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Nhập mô tả về thành phần, hương vị..." className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px] p-3 text-sm resize-y" />
                </div>
                
                {/* Modifier Groups Section (Requirement 4.3) */}
                {allModifierGroups.length > 0 && (
                  <div className="pt-4 border-t border-[#f0eeeb]">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-[#181411] text-sm font-semibold">Nhóm Tùy chọn (Modifiers)</label>
                      <Link to="/admin/menu/modifiers" className="text-xs text-primary hover:underline">Quản lý nhóm →</Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {allModifierGroups.map((group) => {
                        const isChecked = formData.modifierGroupIds.includes(group.id);
                        return (
                          <label
                            key={group.id}
                            className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-primary/5 ${isChecked ? 'border-primary bg-primary/5' : 'border-[#e6e2de]'}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFormData({ ...formData, modifierGroupIds: [...formData.modifierGroupIds, group.id] });
                                } else {
                                  setFormData({ ...formData, modifierGroupIds: formData.modifierGroupIds.filter(id => id !== group.id) });
                                }
                              }}
                              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <div>
                              <span className="text-sm font-medium text-[#181411]">{group.name}</span>
                              <span className="text-[10px] text-[#8c725f] block">
                                {group.selectionType === 'single' ? 'Chọn 1' : 'Chọn nhiều'}
                                {group.isRequired && ' • Bắt buộc'}
                                {' • '}{group.options?.length || 0} tùy chọn
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
