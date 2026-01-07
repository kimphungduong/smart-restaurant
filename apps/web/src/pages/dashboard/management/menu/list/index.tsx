import { useEffect, useState } from 'react';
import { CiSettings } from 'react-icons/ci';
import {
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiEdit2,
  FiFilter,
  FiGrid,
  FiPlus,
  FiSearch,
  FiStar,
  FiTrash2,
} from 'react-icons/fi';
import { MdDragIndicator, MdOutlineRemoveRedEye } from 'react-icons/md';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ContentButton } from '@/components/buttons';
import { Container } from '@/components/container';
import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { apiClient } from '@/services/api-client';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.menu.root },
  { label: 'Menu', href: paths.dashboard.management.menu.root },
  { label: 'List' },
];

const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN').format(price) + 'đ';

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'available':
      return (
        <span className="px-2 py-0.5 rounded bg-white/90 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">
          Available
        </span>
      );
    case 'sold_out':
      return (
        <span className="px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold">
          Sold Out
        </span>
      );
    case 'unavailable':
      return (
        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
          Unavailable
        </span>
      );
    default:
      return null;
  }
};

export default function MenuContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [categories, setCategories] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // State Initialization from Location State (History)
  const viewState = (location.state as any)?.viewState;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(() => {
    // Priority: 1. viewState.selectedCategory 2. location.state.categoryId (legacy/direct link) 3. null
    return viewState?.selectedCategory || (location.state as any)?.categoryId || null;
  });
  
  const [categorySort, setCategorySort] = useState(viewState?.categorySort || 'displayOrder');

  const [itemFilter, setItemFilter] = useState<{ status: string; search: string; isFeatured: boolean }>(
    viewState?.itemFilter || {
      status: '',
      search: '',
      isFeatured: false
    }
  );
  
  const [itemSort, setItemSort] = useState(viewState?.itemSort || 'createdAt');
  
  const [pagination, setPagination] = useState(
    viewState?.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 }
  );

  // Helper to get current view state for navigation
  const getCurrentViewState = () => ({
    selectedCategory,
    categorySort,
    itemFilter,
    itemSort,
    pagination,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [catsData, itemsData] = await Promise.all([
        apiClient.getCategories(categorySort, 'ASC'),
        apiClient.getMenuItems({
          search: itemFilter.search,
          categoryId: selectedCategory || undefined,
          status: itemFilter.status || undefined,
          isFeatured: itemFilter.isFeatured || undefined,
          sortBy: itemSort,
          sortOrder: 'DESC',
          page: pagination.page,
          limit: pagination.limit,
        }),
      ]);

      if (itemsData) {
        setCategories(catsData || []);
        setMenuItems(itemsData.data || []);
        setPagination(itemsData.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 });
      }
    } catch (error) {
      console.error('Error fetching menu data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('DEBUG: Fetching Data with SelectedCategory:', selectedCategory);
    fetchData();
  }, [selectedCategory, categorySort, itemFilter, itemSort, pagination?.page]);

  const handleToggleCategoryStatus = async (id: string, currentStatus: string) => {
    try {
      if (currentStatus === 'active') {
        if (!confirm('Bạn có chắc muốn NGƯNG HOẠT ĐỘNG danh mục này?')) return;
        await apiClient.updateCategoryStatus(id, 'inactive');
      } else {
        if (!confirm('Bạn có chắc muốn KÍCH HOẠT LẠI danh mục này?')) return;
        await apiClient.updateCategoryStatus(id, 'active');
      }
      fetchData();
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message;
      alert('Lỗi: ' + (typeof msg === 'object' ? JSON.stringify(msg) : msg));
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa món ăn này?')) return;
    try {
      await apiClient.deleteMenuItem(id);
      fetchData();
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message;
      alert('Lỗi xóa món ăn: ' + (typeof msg === 'object' ? JSON.stringify(msg) : msg));
    }
  };

  const handleToggleFeatured = async (item: any) => {
    try {
      // Count currently featured items
      const currentFeaturedCount = menuItems.filter(i => i.featuredOrder).length;
      
      let newFeaturedOrder: number | null = null;

      if (item.featuredOrder) {
        // Remove from carousel
        await apiClient.setFeaturedOrder(item.id, null);
        newFeaturedOrder = null;
      } else {
        // Add to carousel (assign next available order 1-5)
        if (currentFeaturedCount >= 5) {
          alert('Carousel đã đủ 5 món. Vui lòng bỏ bớt trước khi thêm mới.');
          return;
        }
        newFeaturedOrder = currentFeaturedCount + 1;
        await apiClient.setFeaturedOrder(item.id, newFeaturedOrder);
      }
      
      // Optimistic Update: Update state locally without reloading entire list
      setMenuItems(prevItems => 
        prevItems.map(i => 
          i.id === item.id ? { ...i, featuredOrder: newFeaturedOrder } : i
        )
      );
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message;
      alert('Lỗi cập nhật carousel: ' + (typeof msg === 'object' ? JSON.stringify(msg) : msg));
      // Revert/Reload if error
      fetchData();


    }
  };

  return (
    <Page title="Menu Management">
      <PageHeader breadcrumbs={breadcrumbs} title="Menu Management" />
      <Container
        title="Quan lý Danh mục & Món ăn"
        description="Quản lý và theo dõi danh mục và món ăn"
        className="border-0 shadow-none"
        withBorder={false}
        actions={
          <div className="flex gap-3">
            <ContentButton onClick={() => navigate(paths.dashboard.management.modifiers.root)}>
              <CiSettings className="text-lg" />
              <span className="hidden sm:inline">Tùy chọn</span>
            </ContentButton>
            <ContentButton>
              <MdOutlineRemoveRedEye className="text-lg" />
              <span className="hidden sm:inline">Xem khách</span>
            </ContentButton>
            <ContentButton>
              <FiClock className="text-lg" />
              <span className="hidden sm:inline">Lịch sử</span>
            </ContentButton>
          </div>
        }
      >
        <div className="p-4">
          <div className="mx-auto max-w-350 flex flex-col gap-6 h-full">
            {/* Two-column Layout */}
            <div className="flex gap-6 flex-1 min-h-0">
              {/* Categories Sidebar */}
              <div className="w-[320px] flex flex-col gap-4 shrink-0">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[#181411] font-bold ">Danh mục</h3>
                  <Link
                    to={paths.dashboard.management.menu.add}
                    state={{ viewState: getCurrentViewState() }}
                    className="size-9 flex items-center justify-center rounded-lg bg-primary text-white hover:bg-[#e0650f] shadow-lg shadow-primary/20"
                  >
                    <FiPlus className="text-xl" />
                  </Link>
                </div>
                <select
                  value={categorySort}
                  onChange={(e) => setCategorySort(e.target.value)}
                  className="w-full bg-white text-[#181411] text-xs font-medium border border-[#e6e2de] rounded-lg h-9 px-3 focus:ring-1 focus:ring-primary"
                >
                  <option value="displayOrder">Thứ tự hiển thị</option>
                  <option value="name">Tên (A-Z)</option>
                  <option value="createdAt">Ngày tạo</option>
                </select>

                <div className="flex-1 overflow-y-auto flex flex-col gap-3 pb-4">
                  <div
                    onClick={() => {
                      setSelectedCategory(null);
                      setPagination((prev) => ({ ...prev, page: 1 }));
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${!selectedCategory ? 'bg-primary/10 border border-primary/30' : 'bg-white border border-[#e6e2de]'}`}
                  >
                    <span
                      className={`font-bold text-sm ${!selectedCategory ? 'text-[#181411]' : 'text-[#5c4d42]'}`}
                    >
                      Tất cả danh mục
                    </span>
                  </div>

                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setPagination((prev: any) => ({ ...prev, page: 1 }));
                      }}
                      className={`group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${selectedCategory === cat.id ? 'bg-primary/10 border border-primary/30' : cat.status === 'inactive' ? 'bg-[#f5f2f0] border border-[#e6e2de] opacity-80' : 'bg-white border border-[#e6e2de] hover:shadow-md'}`}
                    >
                      {selectedCategory === cat.id && (
                        <div className="absolute inset-y-0 left-0 w-1 bg-primary rounded-l-xl"></div>
                      )}
                      <div className="flex items-center gap-3 pl-2 flex-1">
                        <MdDragIndicator
                          className={`text-xl ${selectedCategory === cat.id ? 'text-primary' : 'text-[#d1ccc7]'}`}
                        />
                        <div className="flex flex-col">
                          <span
                            className={`font-bold text-sm ${selectedCategory === cat.id ? 'text-[#181411]' : 'text-[#5c4d42]'}`}
                          >
                            {cat.name}
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleCategoryStatus(cat.id, cat.status);
                              }}
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded cursor-pointer hover:opacity-80 transition-opacity ${cat.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-gray-200 text-gray-500 border border-gray-300'}`}
                              title="Bấm để đổi trạng thái"
                            >
                              <span
                                className={`size-1.5 rounded-full ${cat.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}
                              ></span>{' '}
                              {cat.status === 'active' ? 'Active' : 'Inactive'}
                            </button>
                            <span className="text-[#8c725f] text-[10px]">{cat.itemCount} món</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Link
                          to={`/admin/menu/categories/${cat.id}/edit`}
                          onClick={(e) => e.stopPropagation()}
                          state={{ viewState: getCurrentViewState() }}
                          className={`p-1.5 rounded-lg ${selectedCategory === cat.id ? 'text-primary hover:bg-primary/20' : 'text-[#8c725f] hover:text-primary hover:bg-primary/10'}`}
                        >
                          <FiEdit2 className="text-lg" />
                        </Link>
                        {/* Trash button removed per user request */}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Menu Items Grid */}
              <div className="flex-1 flex flex-col bg-white rounded-2xl border border-[#e6e2de] shadow-sm overflow-hidden">
                {/* Filters */}
                <div className="p-4 border-b border-[#f0eeeb] flex flex-col gap-4 flex-shrink-0">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative flex-1 min-w-[240px] max-w-md">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a89888]" />
                      <input
                        type="text"
                        placeholder="Lọc tên món ăn..."
                        value={itemFilter.search}
                        onChange={(e) => setItemFilter({ ...itemFilter, search: e.target.value })}
                        className="h-10 w-full bg-[#f5f2f0] border border-[#e6e2de] rounded-lg pl-10 pr-4 text-sm text-[#181411] focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <Link
                      to={paths.dashboard.management.menu.add}
                      state={{ viewState: getCurrentViewState() }}
                      className="flex h-10 items-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md"
                    >
                      <FiPlus className="text-lg" />
                      Thêm Món ăn
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <FiFilter className="text-[#a89888]" />
                      <span className="text-[#8c725f] text-sm font-medium">Lọc:</span>
                    </div>
                    {/* Removed Global Category Filter as Sidebar handles it */}
                    <select
                      value={itemFilter.status}
                      onChange={(e) => {
                        setItemFilter({ ...itemFilter, status: e.target.value });
                        setPagination({ ...pagination, page: 1 });
                      }}
                      className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:border-primary"
                    >
                      <option value="">Tất cả trạng thái</option>
                      <option value="available">Available</option>
                      <option value="sold_out">Sold out</option>
                      <option value="unavailable">Unavailable</option>
                    </select>

                    <button
                      onClick={() => {
                        setItemFilter({ ...itemFilter, isFeatured: !itemFilter.isFeatured });
                        setPagination({ ...pagination, page: 1 });
                      }}
                      className={`h-9 px-4 rounded-lg text-xs font-bold transition-colors border ${
                        itemFilter.isFeatured
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-[#8c725f] border-[#e6e2de] hover:bg-[#f5f2f0]'
                      }`}
                    >
                      Carousel Only
                    </button>

                    <div className="flex items-center gap-2 md:ml-auto">
                      <span className="text-[#8c725f] text-sm font-medium">Xếp:</span>
                      <select
                        value={itemSort}
                        onChange={(e) => setItemSort(e.target.value)}
                        className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:border-primary"
                      >
                        <option value="createdAt">Mới nhất</option>
                        <option value="price">Giá</option>
                        <option value="name">Tên</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Items Grid */}
                <div className="flex-1 overflow-y-auto p-4 bg-[#faf9f8]">
                  {loading ? (
                    <div className="flex justify-center items-center h-40">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : menuItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <p className="text-[#8c725f]">Không tìm thấy món ăn nào.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {menuItems.map((item) => (
                        <div
                          key={item.id}
                          className={`group bg-white border border-[#e6e2de] rounded-xl overflow-hidden hover:shadow-lg transition-all flex flex-col ${item.status === 'unavailable' ? 'opacity-75' : ''}`}
                        >
                          <div
                            className={`aspect-[4/3] bg-cover bg-center relative ${item.status === 'sold_out' ? 'grayscale' : 'group-hover:scale-105 transition-transform duration-500'}`}
                            style={{
                              backgroundImage: `url("${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'}")`,
                            }}
                          >
                            {item.status === 'sold_out' ? (
                              <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                                {getStatusBadge(item.status)}
                              </div>
                            ) : (
                              <div className="absolute top-2 left-2">
                                {getStatusBadge(item.status)}
                              </div>
                            )}
                            {item.isChefRecommended && (
                              <div className="absolute top-2 right-2">
                                <div className="size-7 bg-primary text-white rounded-full flex items-center justify-center shadow-md border-2 border-white">
                                  <FiStar className="text-sm fill-current" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="p-3 flex flex-col gap-1 flex-1">
                            <div className="flex items-center gap-1.5">
                              <FiGrid className="text-[#a89888] text-sm" />
                              <span className="text-xs text-[#a89888] font-medium uppercase tracking-wider">
                                {item.category?.name || 'Chưa phân loại'}
                              </span>
                            </div>
                            <h4 className="text-[#181411] font-bold text-sm leading-snug line-clamp-2 mb-1 mt-1">
                              {item.name}
                            </h4>
                            <span className="text-[10px] text-[#8c725f] mb-2">
                              Ngày tạo: {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                            <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#f0eeeb]">
                              <span
                                className={`font-bold text-base ${item.status === 'sold_out' ? 'text-[#a89888] line-through' : item.status === 'unavailable' ? 'text-[#8c725f]' : 'text-primary'}`}
                              >
                                {formatPrice(Number(item.price))}
                              </span>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleToggleFeatured(item)}
                                  title={item.featuredOrder ? 'Bỏ khỏi carousel' : 'Thêm vào carousel'}
                                  className={`p-1.5 rounded ${
                                    item.featuredOrder
                                      ? 'bg-primary/10 text-primary'
                                      : 'hover:bg-[#f5f2f0] text-[#8c725f] hover:text-primary'
                                  }`}
                                >
                                  <FiStar className={`text-lg ${item.featuredOrder ? 'fill-current' : ''}`} />
                                </button>
                                <Link
                                  to={paths.dashboard.management.menu.edit(item.id)}
                                  state={{ viewState: getCurrentViewState() }}
                                  className="p-1.5 rounded hover:bg-[#f5f2f0] text-[#8c725f] hover:text-primary"
                                >
                                  <FiEdit2 className="text-lg" />
                                </Link>
                                <button
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-1.5 rounded hover:bg-red-50 text-[#8c725f] hover:text-red-500"
                                >
                                  <FiTrash2 className="text-lg" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pagination */}
                <div className="p-3 border-t border-[#f0eeeb] bg-white flex justify-between items-center text-xs text-[#8c725f] flex-shrink-0">
                  <p>
                    Trang <span className="text-[#181411] font-bold">{pagination.page}</span> /{' '}
                    <span className="text-[#181411] font-bold">{pagination.totalPages}</span> (Tổng{' '}
                    {pagination.total} món)
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                      disabled={pagination.page <= 1}
                      className="size-8 rounded border border-[#e6e2de] flex items-center justify-center disabled:opacity-50 hover:bg-[#f5f2f0]"
                    >
                      <FiChevronLeft />
                    </button>
                    <div className="size-8 rounded border border-primary bg-primary/10 text-primary font-bold flex items-center justify-center">
                      {pagination.page}
                    </div>
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                      disabled={pagination.page >= pagination.totalPages}
                      className="size-8 rounded border border-[#e6e2de] hover:bg-[#f5f2f0] flex items-center justify-center disabled:opacity-50"
                    >
                      <FiChevronRight />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Page>
  );
}
