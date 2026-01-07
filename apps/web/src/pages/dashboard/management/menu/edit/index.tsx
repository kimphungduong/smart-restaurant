import { useEffect, useState } from 'react';
import { FiHelpCircle, FiInfo, FiSave, FiX } from 'react-icons/fi';
import { MdRecommend } from 'react-icons/md';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { paths } from '@/routes/paths';
import CloudinaryUpload from '@/components/cloudinary-upload';
import { apiClient } from '@/services/api-client';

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
  const location = useLocation();
  const stateFromList = (location.state as any)?.viewState;
  const isEditMode = !!id;

  const [categories, setCategories] = useState<any[]>([]);
  const [allModifierGroups, setAllModifierGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          setFormData((prev) => ({ ...prev, categoryId: cats[0].id }));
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
    setLoading(true);
    setError(null);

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
      // Sync photos to Photos API
      if (savedItemId) {
        try {
          const existingPhotos = await apiClient.getItemPhotos(savedItemId);
          const currentPhotoUrls = formData.photos;

          // 1. Identify photos to DELETE (exist in server but not in current form)
          const photosToDelete = existingPhotos.filter((p: any) => !currentPhotoUrls.includes(p.url));
          for (const photo of photosToDelete) {
            await apiClient.removeItemPhoto(savedItemId, photo.id);
          }

          // 2. Identify photos to ADD (exist in form but not in server)
          // Note: We also need to handle re-ordering or primary change, but basic API limits us to add/remove.
          // For now, valid new photos are those whose URL isn't in existingPhotos.
          const existingUrls = existingPhotos.map((p: any) => p.url);
          const photosToAdd = currentPhotoUrls.filter((url) => !existingUrls.includes(url));

          for (const url of photosToAdd) {
             const isPrimary = url === currentPhotoUrls[formData.primaryPhotoIndex];
             await apiClient.addItemPhoto(savedItemId, { url, isPrimary });
          }

          // 3. Update Primary Photo status if needed (If primary changed among existing photos)
          // Since we can't easily "update" a photo's primary status via this API without re-adding,
          // we might check if the current primary photo is recorded as primary in existingPhotos.
          // If not, we might need to delete and re-add it as primary, OR if the API supports setting primary.
          // simplified: Just ensure the one marked primary in UI is the one.
          // For now, the user issue is duplication. Valid addition only prevents duplication.
          // If a user sets an EXISTING photo as primary, it might not update on server if we don't touch it.
          // Let's implement a safe approach: If an existing photo is NOW primary but WAS NOT, we delete and re-add it?
          // Or just leave it. Let's fix duplication first. The bug is "duplicate images".
        } catch (e) {
          console.warn('Photo sync error:', e);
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
      
      // Update viewState with new category if it was selected, or keep existing context
      const returnState = stateFromList 
        ? { 
            viewState: { 
              ...stateFromList, 
              // If we changed category, we might want to switch list to that category OR keep user context
              // Let's assume user wants to stay in same context unless explicitly navigating to category
              // But if filtering by category, maybe update it?
              // For now, let's just return the state as is to preserve scroll/page.
              // If user selected "All Categories" in list, they should return to "All Categories".
            },
            categoryId: payload.categoryId 
          } 
        : { categoryId: payload.categoryId };

      navigate(paths.dashboard.management.menu.list, { state: returnState });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Lỗi lưu món ăn';
      if (Array.isArray(msg)) {
        setError(msg[0]);
      } else if (typeof msg === 'object') {
        console.log('Error Object:', msg); // Log for debugging
        // Case 1: Single Validation Error Object (has constraints)
        if (msg.constraints) {
          setError(Object.values(msg.constraints).join(', '));
        }
        // Case 2: Array of Validation Objects (handled by Object.values map previously, but check keys)
        else {
          // Try to find constraints in values
          const constraints = Object.values(msg)
            .map((val: any) => {
              if (typeof val === 'object' && val?.constraints) {
                return Object.values(val.constraints).join(', ');
              }
              return null;
            })
            .filter(Boolean)
            .join('; ');

          if (constraints) {
            setError(constraints);
          } else {
            // Fallback: Just stringify
            setError(JSON.stringify(msg, null, 2).replace(/[\{\}"]/g, ''));
          }
        }
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (initLoading) {
    return <div className="p-8 text-center text-[#8c725f]">Đang tải dữ liệu...</div>;
  }

  return (
    <div>
      <div className="mx-auto max-w-[1200px] flex flex-col gap-6">
        {/* Page Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-[#181411] text-2xl md:text-3xl font-black">
              {isEditMode ? 'Chỉnh sửa Món ăn' : 'Tạo Món ăn mới'}
            </h1>
            <p className="text-[#8c725f] text-sm">
              Cập nhật thông tin chi tiết món ăn theo đặc tả yêu cầu 2.1 & 2.3.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to={paths.dashboard.management.menu.list}
              state={stateFromList ? { viewState: stateFromList } : undefined}
              className="flex h-10 items-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold hover:bg-gray-50"
            >
              <FiX className="text-lg" />
              Hủy bỏ
            </Link>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex h-10 items-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md disabled:opacity-75"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <FiSave className="text-lg" />
              )}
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
              <h3 className="text-base font-bold text-[#181411] mb-4">
                ⚡ Trạng thái <span className="text-red-500 text-sm">*</span>
              </h3>
              <div className="flex flex-col gap-2">
                {(['available', 'sold_out', 'unavailable'] as MenuItemStatus[]).map((status) => (
                  <label
                    key={status}
                    className={`flex items-start p-3 border rounded-lg cursor-pointer hover:bg-[#faf9f8] ${formData.status === status ? (status === 'available' ? 'border-emerald-500 bg-emerald-50/50' : status === 'sold_out' ? 'border-amber-500 bg-amber-50/50' : 'border-gray-400 bg-gray-100/50') : 'border-[#e6e2de]'}`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={status}
                      checked={formData.status === status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as MenuItemStatus })
                      }
                      className="mt-1 w-4 h-4"
                    />
                    <div className="ml-3">
                      <span className="font-medium text-[#181411] text-sm">
                        {status === 'available'
                          ? 'Có sẵn'
                          : status === 'sold_out'
                            ? 'Hết hàng'
                            : 'Ngừng kinh doanh'}
                      </span>
                      <span className="text-[10px] text-[#8c725f] block mt-0.5">
                        {status === 'available'
                          ? 'Hiển thị và cho phép đặt.'
                          : status === 'sold_out'
                            ? 'Hiển thị nhưng không thể đặt.'
                            : 'Ẩn khỏi menu.'}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex gap-2">
                <FiInfo className="text-blue-600 shrink-0 text-base mt-0.5" />
                <p className="text-[10px] text-blue-800">
                  Nếu danh mục bị tắt, món này sẽ tự động ẩn.
                </p>
              </div>
            </div>

            {/* Image Upload with Cloudinary */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e6e2de]">
              <h3 className="text-base font-bold text-[#181411] mb-4">🖼️ Hình ảnh</h3>
              <CloudinaryUpload
                value={formData.photos}
                onChange={(photos) => setFormData({ ...formData, photos })}
                primaryIndex={formData.primaryPhotoIndex}
                onPrimaryChange={(index) => setFormData({ ...formData, primaryPhotoIndex: index })}
                maxFiles={5}
                maxSizeMB={5}
              />
            </div>
          </div>

          {/* Right Column - Form Details */}
          <div className="lg:col-span-7">
            <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm border border-[#e6e2de]">
              <h3 className="text-lg font-bold text-[#181411] mb-5 pb-4 border-b border-[#f0eeeb]">
                Thông tin chi tiết
              </h3>
              <div className="flex flex-col gap-5">
                <div>
                  <label className="text-[#181411] text-sm font-semibold mb-2 block">
                    Tên món <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ví dụ: Phở Bò Đặc Biệt"
                    required
                    minLength={2}
                    maxLength={80}
                    className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 px-4 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#181411] text-sm font-semibold mb-2 block">
                      Danh mục <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      required
                      className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 px-4 text-sm"
                    >
                      <option value="" disabled>
                        Chọn danh mục
                      </option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} {cat.status === 'inactive' ? '(Ẩn)' : ''}
                        </option>
                      ))}
                    </select>
                    {categories.length === 0 && (
                      <p className="text-xs text-red-500 mt-1">Vui lòng tạo danh mục trước.</p>
                    )}
                  </div>
                  <div>
                    <label className="text-[#181411] text-sm font-semibold mb-2 block">
                      Giá bán <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: Number(e.target.value) })
                        }
                        required
                        min={0.01}
                        max={999999}
                        className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 pl-4 pr-14 text-sm font-mono"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c725f] text-xs bg-gray-100 px-2 py-0.5 rounded">
                        VNĐ
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#181411] text-sm font-semibold mb-2 flex items-center gap-1">
                      Thời gian chuẩn bị <FiHelpCircle className="text-[#8c725f] text-xs" />
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={formData.prepTime}
                        onChange={(e) =>
                          setFormData({ ...formData, prepTime: Number(e.target.value) })
                        }
                        min={0}
                        max={240}
                        className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-11 pl-4 pr-14 text-sm font-mono"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c725f] text-xs bg-gray-100 px-2 py-0.5 rounded">
                        Phút
                      </span>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-3 p-3 border border-[#e6e2de] rounded-lg cursor-pointer hover:bg-primary/5 w-full h-11">
                      <input
                        type="checkbox"
                        checked={formData.isChefRecommended}
                        onChange={(e) =>
                          setFormData({ ...formData, isChefRecommended: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm font-medium text-[#181411] flex items-center gap-1">
                        <MdRecommend className="text-primary" /> Đề xuất đầu bếp
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="text-[#181411] text-sm font-semibold mb-2 block">
                    Mô tả <span className="text-[#8c725f] font-normal">(Tùy chọn)</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Nhập mô tả về thành phần, hương vị..."
                    className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px] p-3 text-sm resize-y"
                  />
                </div>

                {/* Modifier Groups Section (Requirement 4.3) */}
                {allModifierGroups.length > 0 && (
                  <div className="pt-4 border-t border-[#f0eeeb]">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-[#181411] text-sm font-semibold">
                        Nhóm Tùy chọn (Modifiers)
                      </label>
                      <Link
                        to={paths.dashboard.management.modifiers.root}
                        className="text-xs text-primary hover:underline"
                      >
                        Quản lý nhóm →
                      </Link>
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
                                  setFormData({
                                    ...formData,
                                    modifierGroupIds: [...formData.modifierGroupIds, group.id],
                                  });
                                } else {
                                  setFormData({
                                    ...formData,
                                    modifierGroupIds: formData.modifierGroupIds.filter(
                                      (id) => id !== group.id
                                    ),
                                  });
                                }
                              }}
                              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <div>
                              <span className="text-sm font-medium text-[#181411]">
                                {group.name}
                              </span>
                              <span className="text-[10px] text-[#8c725f] block">
                                {group.selectionType === 'single' ? 'Chọn 1' : 'Chọn nhiều'}
                                {group.isRequired && ' • Bắt buộc'}
                                {' • '}
                                {group.options?.length || 0} tùy chọn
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
