import { useEffect, useState } from 'react';
import { FiHelpCircle, FiInfo, FiSave, FiX } from 'react-icons/fi';
import { MdRecommend } from 'react-icons/md';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import CloudinaryUpload from '@/components/cloudinary-upload';
import { Container } from '@/components/container';
import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { apiClient } from '@/services/api-client';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.menu.root },
  { label: 'Món ăn', href: paths.dashboard.management.menu.root },
  { label: 'Thêm mới' },
];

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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars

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

      // Sync photos to Photos API
      if (savedItemId) {
        try {
          // Even for new items, we use the diff logic for consistency and robust handling if logic changes
          const existingPhotos = await apiClient.getItemPhotos(savedItemId);
          const currentPhotoUrls = formData.photos;

          // 1. Identify photos to DELETE
          const photosToDelete = existingPhotos.filter(
            (p: any) => !currentPhotoUrls.includes(p.url)
          );
          for (const photo of photosToDelete) {
            await apiClient.removeItemPhoto(savedItemId, photo.id);
          }

          // 2. Identify photos to ADD
          const existingUrls = existingPhotos.map((p: any) => p.url);
          const photosToAdd = currentPhotoUrls.filter((url) => !existingUrls.includes(url));

          for (const url of photosToAdd) {
            const isPrimary = url === currentPhotoUrls[formData.primaryPhotoIndex];
            await apiClient.addItemPhoto(savedItemId, { url, isPrimary });
          }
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

      const returnState = stateFromList
        ? { viewState: stateFromList, categoryId: payload.categoryId }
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
            setError(JSON.stringify(msg, null, 2).replace(/[\\{}"]/g, ''));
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
    <Page title="Thêm món ăn">
      <PageHeader breadcrumbs={breadcrumbs} title={'Thêm món ăn'} />
      <Container className="border-0 shadow-none" withBorder={false}>
        <div>
          <div className="flex flex-col gap-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl shadow-sm border border-[#e6e2de] p-4 pb-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left Column - Status & Image */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  {/* Status */}
                  <div>
                    <h3 className="text-sm font-bold text-[#181411] mb-3">
                      Trạng thái <span className="text-red-500 text-xs">*</span>
                    </h3>
                    <div className="flex flex-col gap-2">
                      {(['available', 'sold_out', 'unavailable'] as MenuItemStatus[]).map(
                        (status) => (
                          <label
                            key={status}
                            className={`flex items-center h-10 px-3 border rounded-lg cursor-pointer hover:bg-[#faf9f8] ${formData.status === status ? (status === 'available' ? 'border-emerald-500 bg-emerald-50/50' : status === 'sold_out' ? 'border-amber-500 bg-amber-50/50' : 'border-gray-400 bg-gray-100/50') : 'border-[#e6e2de]'}`}
                          >
                            <input
                              type="radio"
                              name="status"
                              value={status}
                              checked={formData.status === status}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  status: e.target.value as MenuItemStatus,
                                })
                              }
                              className="w-4 h-4"
                            />
                            <span className="ml-2 font-medium text-[#181411] text-sm">
                              {status === 'available'
                                ? 'Có sẵn'
                                : status === 'sold_out'
                                  ? 'Hết hàng'
                                  : 'Ngừng kinh doanh'}
                            </span>
                          </label>
                        )
                      )}
                    </div>
                    <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg flex gap-2 items-center">
                      <FiInfo className="text-blue-600 shrink-0 text-sm" />
                      <p className="text-[10px] text-blue-800">
                        Nếu danh mục bị tắt, món này sẽ tự động ẩn.
                      </p>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-[#f0eeeb] pt-4">
                    <h3 className="text-sm font-bold text-[#181411] mb-3">🖼️ Hình ảnh</h3>
                    <CloudinaryUpload
                      value={formData.photos}
                      onChange={(photos) => setFormData({ ...formData, photos })}
                      primaryIndex={formData.primaryPhotoIndex}
                      onPrimaryChange={(index) =>
                        setFormData({ ...formData, primaryPhotoIndex: index })
                      }
                      maxFiles={5}
                      maxSizeMB={5}
                    />
                  </div>
                </div>

                {/* Right Column - Form Details */}
                <div className="lg:col-span-7 lg:border-l lg:border-[#f0eeeb] lg:pl-4">
                  <h3 className="text-sm font-bold text-[#181411] mb-3 pb-3 border-b border-[#f0eeeb]">
                    Thông tin chi tiết
                  </h3>
                  <div className="flex flex-col gap-3">
                    <div>
                      <label className="text-[#181411] text-xs font-semibold mb-1 block">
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
                        className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-10 px-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[#181411] text-xs font-semibold mb-1 block">
                          Danh mục <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.categoryId}
                          onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                          required
                          className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-10 px-3 text-sm"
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
                        <label className="text-[#181411] text-xs font-semibold mb-1 block">
                          Giá bán <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={formData.price === 0 ? '' : formData.price}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^0-9]/g, '');
                              setFormData({ ...formData, price: value === '' ? 0 : Number(value) });
                            }}
                            placeholder="0"
                            required
                            className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-10 pl-3 pr-12 text-sm font-mono"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8c725f] text-[10px] bg-gray-100 px-1.5 py-0.5 rounded">
                            VNĐ
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[#181411] text-xs font-semibold mb-1 flex items-center gap-1">
                          Thời gian chuẩn bị <FiHelpCircle className="text-[#8c725f] text-[10px]" />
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
                            className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary h-10 pl-3 pr-12 text-sm font-mono"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8c725f] text-[10px] bg-gray-100 px-1.5 py-0.5 rounded">
                            Phút
                          </span>
                        </div>
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 p-2 border border-[#e6e2de] rounded-lg cursor-pointer hover:bg-primary/5 w-full h-10">
                          <input
                            type="checkbox"
                            checked={formData.isChefRecommended}
                            onChange={(e) =>
                              setFormData({ ...formData, isChefRecommended: e.target.checked })
                            }
                            className="w-3.5 h-3.5 rounded border-gray-300 text-primary focus:ring-primary"
                          />
                          <span className="text-xs font-medium text-[#181411] flex items-center gap-1">
                            <MdRecommend className="text-primary text-sm" /> Đề xuất đầu bếp
                          </span>
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="text-[#181411] text-xs font-semibold mb-1 block">
                        Mô tả <span className="text-[#8c725f] font-normal">(Tùy chọn)</span>
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Nhập mô tả về thành phần, hương vị..."
                        className="w-full rounded-lg border border-[#e6e2de] focus:border-primary focus:ring-1 focus:ring-primary min-h-[70px] p-2 text-sm resize-y"
                      />
                    </div>

                    {/* Modifier Groups Section (Requirement 4.3) */}
                    {allModifierGroups.length > 0 && (
                      <div className="pt-4 border-t border-[#f0eeeb]">
                        <div className="flex items-center justify-between mb-3">
                          <label className="text-[#181411] text-sm font-semibold">
                            Nhóm bổ sung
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

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-2 pt-4 border-t border-[#f0eeeb] mt-4">
                    <Link
                      to={paths.dashboard.management.menu.list}
                      state={stateFromList ? { viewState: stateFromList } : undefined}
                      className="flex h-10 items-center gap-2 rounded-lg bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-medium hover:bg-gray-50"
                    >
                      <FiX className="text-base" />
                      Hủy bỏ
                    </Link>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex h-10 items-center gap-2 rounded-lg bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          <span>Đang lưu...</span>
                        </>
                      ) : (
                        <>
                          <FiSave className="text-base" />
                          Lưu món ăn
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </Page>
  );
}
