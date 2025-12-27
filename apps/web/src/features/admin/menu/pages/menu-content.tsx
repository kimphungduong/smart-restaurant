import { FiPlus, FiGrid, FiEdit2, FiTrash2, FiStar, FiChevronLeft, FiChevronRight, FiSearch, FiEye, FiClock } from 'react-icons/fi';
import { MdDragIndicator } from 'react-icons/md';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiClient } from '@/services/api-client';
import CategoryFormPanel from '../components/category-form-panel';

const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN').format(price) + 'đ';

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'available': return <span className="px-2 py-0.5 rounded bg-white/90 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">Available</span>;
    case 'sold_out': return <span className="px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold">Sold Out</span>;
    case 'unavailable': return <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">Unavailable</span>;
    default: return null;
  }
};

export default function MenuContent() {
  const location = useLocation();
  const [categories, setCategories] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedCategory, setSelectedCategory] = useState<string | null>(() => {
    const stateCat = (location.state as any)?.categoryId;
    console.log('DEBUG: MenuContent Init - Location State:', location.state, 'SelectedCat:', stateCat);
    return stateCat || null;
  });
  const [categorySort, setCategorySort] = useState('displayOrder');
  
  const [itemFilter, setItemFilter] = useState({ status: '', search: '', chefRecommended: false });
  const [itemSort, setItemSort] = useState('createdAt');
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });

  // Category Form Panel state
  const [categoryPanelOpen, setCategoryPanelOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  
  // Drag and drop state
  const [draggedCategoryId, setDraggedCategoryId] = useState<string | null>(null);
  const [dragOverCategoryId, setDragOverCategoryId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [catsData, itemsData] = await Promise.all([
        apiClient.getCategories(categorySort, 'ASC'),
        apiClient.getMenuItems({ 
          search: itemFilter.search,
          categoryId: selectedCategory || undefined,
          status: itemFilter.status || undefined,
          chefRecommended: itemFilter.chefRecommended || undefined,
          sortBy: itemSort,
          sortOrder: itemSort === 'totalQuantityOrdered' ? 'DESC' : 'DESC',
          page: pagination.page,
          limit: pagination.limit
        })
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

  // Drag and drop handlers for category reorder
  const handleDragStart = (e: React.DragEvent, categoryId: string) => {
    e.dataTransfer.effectAllowed = 'move';
    setDraggedCategoryId(categoryId);
  };

  const handleDragOver = (e: React.DragEvent, categoryId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (categoryId !== draggedCategoryId) {
      setDragOverCategoryId(categoryId);
    }
  };

  const handleDragLeave = () => {
    setDragOverCategoryId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    setDragOverCategoryId(null);
    
    if (!draggedCategoryId || draggedCategoryId === targetCategoryId) {
      setDraggedCategoryId(null);
      return;
    }
    
    // Reorder categories locally first for immediate feedback
    const draggedIndex = categories.findIndex(c => c.id === draggedCategoryId);
    const targetIndex = categories.findIndex(c => c.id === targetCategoryId);
    
    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedCategoryId(null);
      return;
    }
    
    const newCategories = [...categories];
    const [removed] = newCategories.splice(draggedIndex, 1);
    newCategories.splice(targetIndex, 0, removed);
    
    // Update displayOrder for all affected categories
    const updates = newCategories.map((cat, index) => ({
      id: cat.id,
      displayOrder: index + 1
    }));
    
    setCategories(newCategories.map((cat, index) => ({ ...cat, displayOrder: index + 1 })));
    setDraggedCategoryId(null);
    
    // Persist to database
    try {
      await Promise.all(
        updates.map(u => apiClient.updateCategory(u.id, { displayOrder: u.displayOrder }))
      );
    } catch (error) {
      console.error('Failed to save order:', error);
      fetchData(); // Revert on error
    }
  };

  const handleDragEnd = () => {
    setDraggedCategoryId(null);
    setDragOverCategoryId(null);
  };

  return (
    <div className="p-4 md:p-8 h-full">
      <div className="mx-auto max-w-[1400px] flex flex-col gap-6 h-full">
        {/* Page Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 flex-shrink-0">
          <div>
            <h1 className="text-[#181411] text-3xl font-black leading-tight tracking-[-0.033em]">Quản lý Danh mục & Món ăn</h1>
            <p className="text-[#8c725f] text-base font-normal">Quản lý và theo dõi danh mục và món ăn</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/menu/modifiers" className="flex h-10 items-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50">⚙️<span className="hidden sm:inline">Tùy chọn</span></Link>
            <button className="flex h-10 items-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50"><FiEye className="text-lg" /><span className="hidden sm:inline">Xem khách</span></button>
            <button className="flex h-10 items-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50"><FiClock className="text-lg" /><span className="hidden sm:inline">Lịch sử</span></button>
          </div>
        </div>

        {/* Two-column Layout */}
        <div className="flex gap-6 flex-1 min-h-0">
          {/* Categories Sidebar */}
          <div className="w-[320px] flex flex-col gap-4 flex-shrink-0">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-[#181411] font-bold text-lg">Danh mục</h3>
              <button onClick={() => { setEditingCategoryId(null); setCategoryPanelOpen(true); }} className="size-9 flex items-center justify-center rounded-lg bg-primary text-white hover:bg-[#e0650f] shadow-lg shadow-primary/20"><FiPlus className="text-xl" /></button>
            </div>
            <select value={categorySort} onChange={(e) => setCategorySort(e.target.value)} className="w-full bg-white text-[#181411] text-xs font-medium border border-[#e6e2de] rounded-lg h-9 px-3 focus:ring-1 focus:ring-primary">
              <option value="displayOrder">Thứ tự hiển thị</option>
              <option value="name">Tên (A-Z)</option>
              <option value="createdAt">Ngày tạo</option>
            </select>

            <div className="flex-1 overflow-y-auto flex flex-col gap-3 pb-4">
              <div onClick={() => { setSelectedCategory(null); setPagination(prev => ({...prev, page: 1})); }} className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${!selectedCategory ? 'bg-primary/10 border border-primary/30' : 'bg-white border border-[#e6e2de]'}`}>
                <span className={`font-bold text-sm ${!selectedCategory ? 'text-[#181411]' : 'text-[#5c4d42]'}`}>Tất cả danh mục</span>
              </div>
              
              {categories.map((cat) => (
                <div 
                  key={cat.id} 
                  onClick={() => { setSelectedCategory(cat.id); setPagination(prev => ({...prev, page: 1})); }} 
                  draggable
                  onDragStart={(e) => handleDragStart(e, cat.id)}
                  onDragOver={(e) => handleDragOver(e, cat.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, cat.id)}
                  onDragEnd={handleDragEnd}
                  className={`group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all 
                    ${draggedCategoryId === cat.id ? 'opacity-50 scale-95' : ''}
                    ${dragOverCategoryId === cat.id ? 'ring-2 ring-primary ring-offset-2' : ''}
                    ${selectedCategory === cat.id ? 'bg-primary/10 border border-primary/30' : cat.status === 'inactive' ? 'bg-[#f5f2f0] border border-[#e6e2de] opacity-80' : 'bg-white border border-[#e6e2de] hover:shadow-md'}`}
                >
                  {selectedCategory === cat.id && <div className="absolute inset-y-0 left-0 w-1 bg-primary rounded-l-xl"></div>}
                  <div className="flex items-center gap-3 pl-2 flex-1">
                    <MdDragIndicator 
                      className={`text-xl cursor-grab active:cursor-grabbing ${selectedCategory === cat.id ? 'text-primary' : 'text-[#d1ccc7] hover:text-primary'}`} 
                      title="Kéo để sắp xếp thứ tự"
                    />
                    <div className="flex flex-col">
                      <span className={`font-bold text-sm ${selectedCategory === cat.id ? 'text-[#181411]' : 'text-[#5c4d42]'}`}>{cat.name}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <button onClick={(e) => { e.stopPropagation(); handleToggleCategoryStatus(cat.id, cat.status); }} className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded cursor-pointer hover:opacity-80 transition-opacity ${cat.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-gray-200 text-gray-500 border border-gray-300'}`} title="Bấm để đổi trạng thái">
                          <span className={`size-1.5 rounded-full ${cat.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></span> {cat.status === 'active' ? 'Active' : 'Inactive'}
                        </button>
                        <span className="text-[#8c725f] text-[10px]">{cat.itemCount} món</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={(e) => { e.stopPropagation(); setEditingCategoryId(cat.id); setCategoryPanelOpen(true); }} className={`p-1.5 rounded-lg ${selectedCategory === cat.id ? 'text-primary hover:bg-primary/20' : 'text-[#8c725f] hover:text-primary hover:bg-primary/10'}`}><FiEdit2 className="text-lg" /></button>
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
                  <input type="text" placeholder="Lọc tên món ăn..." value={itemFilter.search} onChange={(e) => setItemFilter({ ...itemFilter, search: e.target.value })} className="h-10 w-full bg-[#f5f2f0] border border-[#e6e2de] rounded-lg pl-10 pr-4 text-sm text-[#181411] focus:border-primary focus:ring-1 focus:ring-primary" />
                </div>
                <Link to="/admin/menu/items/new" className="flex h-10 items-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md"><FiPlus className="text-lg" />Thêm Món ăn</Link>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2"><span className="text-[#8c725f] text-sm font-medium">Lọc:</span></div>
                {/* Chef Recommendation Filter */}
                <button
                  onClick={() => { setItemFilter({ ...itemFilter, chefRecommended: !itemFilter.chefRecommended }); setPagination({...pagination, page: 1}); }}
                  className={`h-9 px-3 rounded-lg text-xs font-medium border transition-all flex items-center gap-2 ${
                    itemFilter.chefRecommended 
                      ? 'bg-primary/10 border-primary text-primary' 
                      : 'bg-white border-[#e6e2de] text-[#8c725f] hover:border-primary/50'
                  }`}
                >
                  <FiStar className={itemFilter.chefRecommended ? 'fill-current' : ''} />
                  Đề xuất Chef
                </button>
                {/* Status Filter */}
                <select value={itemFilter.status} onChange={(e) => { setItemFilter({ ...itemFilter, status: e.target.value }); setPagination({...pagination, page: 1}); }} className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:border-primary">
                  <option value="">Tất cả trạng thái</option>
                  <option value="available">Available</option>
                  <option value="sold_out">Sold out</option>
                  <option value="unavailable">Unavailable</option>
                </select>
                <div className="flex items-center gap-2 md:ml-auto">
                  <span className="text-[#8c725f] text-sm font-medium">Xếp:</span>
                  <select value={itemSort} onChange={(e) => setItemSort(e.target.value)} className="h-9 bg-white border border-[#e6e2de] rounded-lg px-3 text-xs text-[#181411] focus:border-primary">
                    <option value="createdAt">Mới nhất</option>
                    <option value="totalQuantityOrdered">Phổ biến nhất</option>
                    <option value="price">Giá</option>
                    <option value="name">Tên</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Items Grid */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#faf9f8]">
              {loading ? (
                <div className="flex justify-center items-center h-40"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
              ) : menuItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center"><p className="text-[#8c725f]">Không tìm thấy món ăn nào.</p></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {menuItems.map((item) => (
                    <div key={item.id} className={`group bg-white border border-[#e6e2de] rounded-xl overflow-hidden hover:shadow-lg transition-all flex flex-col ${item.status === 'unavailable' ? 'opacity-75' : ''}`}>
                      <div className={`aspect-[4/3] bg-cover bg-center relative ${item.status === 'sold_out' ? 'grayscale' : 'group-hover:scale-105 transition-transform duration-500'}`} style={{ backgroundImage: `url("${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'}")` }}>
                        {item.status === 'sold_out' ? <div className="absolute inset-0 bg-white/50 flex items-center justify-center">{getStatusBadge(item.status)}</div> : <div className="absolute top-2 left-2">{getStatusBadge(item.status)}</div>}
                        {item.isChefRecommended && <div className="absolute top-2 right-2"><div className="size-7 bg-primary text-white rounded-full flex items-center justify-center shadow-md border-2 border-white"><FiStar className="text-sm fill-current" /></div></div>}
                      </div>
                      <div className="p-3 flex flex-col gap-1 flex-1">
                        <div className="flex items-center gap-1.5"><FiGrid className="text-[#a89888] text-sm" /><span className="text-xs text-[#a89888] font-medium uppercase tracking-wider">{item.category?.name || 'Chưa phân loại'}</span></div>
                        <h4 className="text-[#181411] font-bold text-sm leading-snug line-clamp-2 mb-1 mt-1">{item.name}</h4>
                        <span className="text-[10px] text-[#8c725f] mb-2">Ngày tạo: {new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>
                        <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#f0eeeb]">
                          <span className={`font-bold text-base ${item.status === 'sold_out' ? 'text-[#a89888] line-through' : item.status === 'unavailable' ? 'text-[#8c725f]' : 'text-primary'}`}>{formatPrice(Number(item.price))}</span>
                          <div className="flex gap-1"><Link to={`/admin/menu/items/${item.id}/edit`} className="p-1.5 rounded hover:bg-[#f5f2f0] text-[#8c725f] hover:text-primary"><FiEdit2 className="text-lg" /></Link><button onClick={() => handleDeleteItem(item.id)} className="p-1.5 rounded hover:bg-red-50 text-[#8c725f] hover:text-red-500"><FiTrash2 className="text-lg" /></button></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pagination */}
            <div className="p-3 border-t border-[#f0eeeb] bg-white flex justify-between items-center text-xs text-[#8c725f] flex-shrink-0">
              <p>Trang <span className="text-[#181411] font-bold">{pagination.page}</span> / <span className="text-[#181411] font-bold">{pagination.totalPages}</span> (Tổng {pagination.total} món)</p>
              <div className="flex gap-2">
                <button onClick={() => setPagination({...pagination, page: pagination.page - 1})} disabled={pagination.page <= 1} className="size-8 rounded border border-[#e6e2de] flex items-center justify-center disabled:opacity-50 hover:bg-[#f5f2f0]"><FiChevronLeft /></button>
                <div className="size-8 rounded border border-primary bg-primary/10 text-primary font-bold flex items-center justify-center">{pagination.page}</div>
                <button onClick={() => setPagination({...pagination, page: pagination.page + 1})} disabled={pagination.page >= pagination.totalPages} className="size-8 rounded border border-[#e6e2de] hover:bg-[#f5f2f0] flex items-center justify-center disabled:opacity-50"><FiChevronRight /></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Form Panel */}
      {categoryPanelOpen && (
        <CategoryFormPanel
          categoryId={editingCategoryId}
          onClose={() => { setCategoryPanelOpen(false); setEditingCategoryId(null); }}
          onSuccess={() => fetchData()}
        />
      )}
    </div>
  );
}
