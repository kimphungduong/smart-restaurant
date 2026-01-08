import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { 
  Category, 
  useDeleteCategory, 
  useGetCategories, 
  useUpdateCategoryStatus,
  useEntityTable 
} from '@/hooks';
import { AddButton, RefreshButton } from '@/components/buttons';
import { DataTable } from '@/components/data-table';
import { SearchInput } from '@/components/forms/search-input';
import { ConfirmModal } from '@/components/modals';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { CategoryForm } from './category-form';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

import { formatDate } from '@/utilities/date';

type SortableFields = Pick<Category, 'name' | 'displayOrder' | 'status' | 'createdAt'>;

interface CategoryTableColumn {
  accessor: keyof Category | 'actions';
  title: string;
  width?: number;
  sortable?: boolean;
  filtering?: boolean;
  filter?: React.ReactNode;
  noWrap?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  render?: (category: Category) => React.ReactNode;
}

export function CategoryTable() {
  const {
    // Modal state
    createModalOpened,
    openCreateModal,
    closeCreateModal,
    editModalOpened,
    handleCloseEditModal,
    deleteModalOpened,
    closeDeleteModal,

    // Selection state
    selectedEntityId,
    entityToDelete,
    setEntityToDelete,

    // Actions
    handleEditEntity,
    handleDeleteEntity,
    handleCancelDelete,

    // Search & Query
    search,
    setSearch,
    page,
    limit,
    setPage,
    setLimit,
    filterJson,
    sortJson,

    // Data table state
    dataTableState: { tabs, sort },
  } = useEntityTable<SortableFields, Category>({
    sortConfig: {
      direction: 'asc',
      column: 'displayOrder',
    },
    tabsConfig: {
      tabs: [
        { value: '*', label: 'Tất cả' },
        { value: 'active', label: 'Hoạt động', color: '#10b981' }, // emerald-500
        { value: 'inactive', label: 'Ngưng hoạt động', color: '#6b7280' }, // gray-500
      ],
    },
    // Map tab value to filter JSON
    createFilterJson: (tabValue) => 
      tabValue !== '*' ? JSON.stringify({ status: tabValue }) : undefined,
  });

  // Data Fetching
  const { data, isLoading, refetch, isFetching } = useGetCategories({
    query: {
      page,
      limit,
      search: search || undefined,
      filter: filterJson,
      sort: sortJson,
    },
  });

  const categories = useMemo(() => data?.data ?? [], [data?.data]);
  const meta = data?.meta;

  // Mutations
  const { mutate: deleteCategory, isPending: isDeleting } = useDeleteCategory();
  const { mutate: updateStatus } = useUpdateCategoryStatus();

  // Handlers
  const handleDelete = useCallback((id: string) => {
    handleDeleteEntity(id, categories);
  }, [handleDeleteEntity, categories]);

  const handleConfirmDelete = () => {
    if (!entityToDelete) return;
    deleteCategory(entityToDelete.id, {
        onSuccess: () => {
            toast.success('Đã xóa danh mục thành công');
            closeDeleteModal();
            setEntityToDelete(null);
        },
        onError: (err: any) => {
            toast.error(err.message || 'Lỗi khi xóa danh mục');
        }
    });
  };

  const handleToggleStatus = (category: Category) => {
    const newStatus = category.status === 'active' ? 'inactive' : 'active';
    updateStatus({ id: category.id, status: newStatus }, {
        onSuccess: () => toast.success(`Đã cập nhật trạng thái thành ${newStatus}`),
        onError: () => toast.error('Lỗi cập nhật trạng thái')
    });
  };

  // Columns
  const columns: CategoryTableColumn[] = useMemo(() => [
    {
        accessor: 'displayOrder',
        title: 'Thứ tự',
        width: 100,
        sortable: true,
        textAlign: 'center',
    },
    {
        accessor: 'name',
        title: 'Tên danh mục',
        sortable: true,
        render: (cat) => <span className="font-bold text-[#181411]">{cat.name}</span>
    },
    {
        accessor: 'description',
        title: 'Mô tả',
        render: (cat) => <span className="text-[#8c725f] text-sm truncate max-w-xs">{cat.description || '—'}</span>
    },
    {
        accessor: 'itemCount' as any, // Virtual field
        title: 'Số món',
        width: 100,
        textAlign: 'center',
        render: (cat) => (
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                {cat.itemCount} món
            </span>
        )
    },
    {
        accessor: 'createdAt' as any,
        title: 'Ngày tạo',
        width: 150,
        sortable: true,
        render: (cat: Category) => <span className="text-gray-600 text-sm">{cat.createdAt ? formatDate(cat.createdAt) : '—'}</span>
    },


    {
        accessor: 'status',
        title: 'Trạng thái',
        width: 150,
        textAlign: 'center',
        render: (cat) => (
            <div 
                className="flex justify-center cursor-pointer"
                onClick={(e) => { e.stopPropagation(); handleToggleStatus(cat); }}
            >
                <Badge 
                    className={`gap-1.5 px-4 py-0.5 rounded-full text-xs font-medium border transition-colors justify-center min-w-[90px] ${
                      cat.status === 'active'
                        ? 'bg-green-500 text-white border-green-500 hover:bg-green-600'
                        : 'bg-gray-500 text-white border-gray-500 hover:bg-gray-600'
                    }`}
                >
                    {cat.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
            </div>
        )
    },
    {
        accessor: 'actions',
        title: 'Hành động',
        width: 120,
        textAlign: 'right',
        render: (cat) => (
            <div className="flex items-center justify-end gap-1">
                 <button
                      onClick={() => handleEditEntity(cat.id)}
                      className="p-2 rounded-lg hover:bg-[#f5f2f0] text-[#8c725f] hover:text-primary transition-colors"
                      title="Chỉnh sửa"
                    >
                      <FiEdit2 className="text-lg" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-[#8c725f] hover:text-red-500 transition-colors"
                      title="Xóa"
                    >
                      <FiTrash2 className="text-lg" />
                    </button>
            </div>
        )
    }
  ], [handleEditEntity, handleDelete, handleToggleStatus]);

  // Find selected category for editing - getting from list by string ID
  const editingCategory = categories.find(c => c.id === selectedEntityId) || null;

  return (
    <>
      <DataTable.Container>
        <DataTable.Title
            title="Quản lý Danh mục"
            description="Danh sách các danh mục món ăn"
            actions={
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <SearchInput 
                        placeholder="Tìm kiếm danh mục..."
                        defaultValue={search}
                        onSearch={setSearch}
                        className="w-full sm:w-64"
                    />
                    <div className="flex items-center gap-2">
                        <RefreshButton onClick={() => refetch()} disabled={isFetching} />
                        <AddButton onClick={openCreateModal} label="Thêm danh mục">
                             <span className="hidden md:inline">Thêm danh mục</span>
                        </AddButton>
                    </div>
                </div>
            }
        />
        <DataTable.Tabs tabs={tabs.tabs} onChange={tabs.change} />
        {/* We can use DataTable.Filters if we needed more specific column filters */}
        
        <DataTable.Content>
            <DataTable.Table 
                records={categories}
                columns={columns as any}
                page={page}
                recordsPerPage={limit}
                totalRecords={meta?.totalItems ?? 0}
                onPageChange={setPage}
                onRecordsPerPageChange={setLimit}
                recordsPerPageOptions={[5, 15, 30]}
                fetching={isLoading}
                sortStatus={sort.status}
                onSortStatusChange={sort.change}
                minHeight={300}
                noRecordsText="Không tìm thấy danh mục nào"
            />
        </DataTable.Content>
      </DataTable.Container>

      {/* Create Modal */}
      <Dialog open={createModalOpened} onOpenChange={(open) => !open && closeCreateModal()}>
        <DialogContent className="sm:max-w-xl">
             <DialogHeader>
                <DialogTitle>Thêm Danh mục Mới</DialogTitle>
             </DialogHeader>
             <CategoryForm 
                onSuccess={() => { closeCreateModal(); refetch(); }} 
                onCancel={closeCreateModal} 
             />
        </DialogContent>
      </Dialog>
      
      {/* Edit Modal */}
      <Dialog open={editModalOpened} onOpenChange={(open) => !open && handleCloseEditModal()}>
        <DialogContent className="sm:max-w-xl">
             <DialogHeader>
                <DialogTitle>Chỉnh sửa Danh mục</DialogTitle>
             </DialogHeader>
             {/* Only render form if we have data to avoid flicker or empty state */}
             {editingCategory && (
                <CategoryForm 
                    initialData={editingCategory}
                    onSuccess={() => { handleCloseEditModal(); refetch(); }} 
                    onCancel={handleCloseEditModal} 
                />
             )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmModal 
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title="Xóa Danh mục"
        message={
            entityToDelete ? (
                <>Bạn có chắc muốn xóa danh mục <strong>{entityToDelete.name}</strong>? <br/>Hành động này không thể hoàn tác.</>
            ) : "Bạn có chắc muốn xóa?"
        }
        confirmText="Xóa"
        cancelText="Hủy"
        confirmColor="red"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}
