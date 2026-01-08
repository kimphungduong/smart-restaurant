import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import { Container } from '@/components/container';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { apiClient } from '@/services/api-client';
import { CategoryForm } from './category-form';

interface Category {
  id: string;
  name: string;
  description?: string;
  displayOrder: number;
  status: 'active' | 'inactive';
  itemCount: number;
}

export function CategoryTable() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getCategories('displayOrder', 'ASC');
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      const confirmMsg = currentStatus === 'active'
        ? 'Bạn có chắc muốn NGƯNG HOẠT ĐỘNG danh mục này?'
        : 'Bạn có chắc muốn KÍCH HOẠT LẠI danh mục này?';
      
      if (!confirm(confirmMsg)) return;
      
      await apiClient.updateCategoryStatus(id, newStatus);
      fetchCategories();
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message;
      alert('Lỗi: ' + (typeof msg === 'object' ? JSON.stringify(msg) : msg));
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Bạn có chắc muốn xóa danh mục "${name}"? Hành động này không thể hoàn tác.`)) return;
    
    try {
      await apiClient.deleteCategory(id);
      fetchCategories();
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message;
      alert('Lỗi xóa danh mục: ' + (typeof msg === 'object' ? JSON.stringify(msg) : msg));
    }
  };

  const handleAdd = () => {
    setEditingCategory(null);
    setShowModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setShowModal(true);
  };

  return (
    <Container
      actions={
        <button
          onClick={handleAdd}
          className="flex h-9 items-center gap-2 rounded-lg bg-primary hover:bg-[#e0650f] px-4 text-white text-sm font-bold shadow-md"
        >
          <FiPlus className="text-lg" />
          Thêm danh mục
        </button>
      }
    >
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-12 text-[#8c725f]">
          <p className="mb-4">Chưa có danh mục nào.</p>
          <button
            onClick={handleAdd}
            className="text-primary hover:underline font-semibold"
          >
            Tạo danh mục đầu tiên →
          </button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Thứ tự</TableHead>
              <TableHead>Tên danh mục</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead className="w-24 text-center">Số món</TableHead>
              <TableHead className="w-28 text-center">Trạng thái</TableHead>
              <TableHead className="w-32 text-center">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat.id} className={cat.status === 'inactive' ? 'opacity-60' : ''}>
                <TableCell className="font-medium text-center">{cat.displayOrder}</TableCell>
                <TableCell className="font-bold text-[#181411]">{cat.name}</TableCell>
                <TableCell className="text-[#8c725f] text-sm max-w-xs truncate">
                  {cat.description || '—'}
                </TableCell>
                <TableCell className="text-center">
                  <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                    {cat.itemCount} món
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <button
                    onClick={() => handleToggleStatus(cat.id, cat.status)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      cat.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                        : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                    }`}
                    title="Bấm để đổi trạng thái"
                  >
                    <span className={`size-2 rounded-full ${cat.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                    {cat.status === 'active' ? 'Active' : 'Inactive'}
                  </button>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="p-2 rounded-lg hover:bg-[#f5f2f0] text-[#8c725f] hover:text-primary transition-colors"
                      title="Chỉnh sửa"
                    >
                      <FiEdit2 className="text-lg" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id, cat.name)}
                      className="p-2 rounded-lg hover:bg-red-50 text-[#8c725f] hover:text-red-500 transition-colors"
                      title="Xóa danh mục"
                    >
                      <FiTrash2 className="text-lg" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Modal Form */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingCategory ? 'Chỉnh sửa Danh mục' : 'Thêm Danh mục mới'}
            </DialogTitle>
          </DialogHeader>
          
          <CategoryForm 
            initialData={editingCategory}
            onSuccess={() => {
              setShowModal(false);
              fetchCategories();
            }}
            onCancel={() => setShowModal(false)}
          />
        </DialogContent>
      </Dialog>
    </Container>
  );
}
