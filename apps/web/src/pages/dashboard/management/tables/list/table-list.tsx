import { useEffect, useState } from 'react';
import { IoPrintOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { AddButton, ContentButton } from '@/components/buttons';
import { Container } from '@/components/container';
import { paths } from '@/routes';
import { apiClient } from '@/services/api-client';
import type { Table, TableFilters } from '@/types/table.types';
import QrCodeModal from './components/qr-code-modal';
import TableFormPanel from './components/table-form-panel';

export function TablesList() {
  const navigate = useNavigate();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TableFilters>({
    sortBy: 'tableNumber',
    sortOrder: 'ASC',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  const [showFormPanel, setShowFormPanel] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);

  // Fetch tables
  const fetchTables = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.getTables(filters);
      setTables(data);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách bàn');
      console.error('Error fetching tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, [filters]);

  // Filter and search
  const filteredTables = tables.filter((table) => {
    const matchesSearch =
      table.tableNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      table.location?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = selectedLocation === 'all' || table.location === selectedLocation;
    return matchesSearch && matchesLocation;
  });

  // Get unique locations
  const locations = Array.from(new Set(tables.map((t) => t.location).filter(Boolean)));

  // Handle actions
  const handleCreateTable = () => {
    setSelectedTable(null);
    setShowFormPanel(true);
  };

  const handleEditTable = (table: Table) => {
    setSelectedTable(table);
    setShowFormPanel(true);
  };

  const handleToggleStatus = async (table: Table) => {
    // Toggle between available and inactive
    const newStatus = table.status === 'inactive' ? 'available' : 'inactive';
    const confirmMsg =
      newStatus === 'inactive'
        ? `Bạn có chắc muốn ngừng hoạt động bàn ${table.tableNumber}?`
        : `Bạn có chắc muốn kích hoạt bàn ${table.tableNumber}?`;

    if (!confirm(confirmMsg)) return;

    try {
      await apiClient.updateTableStatus(table.id, newStatus);
      fetchTables();
    } catch (err: any) {
      alert('Lỗi khi cập nhật trạng thái: ' + err.message);
    }
  };

  const handleDownloadQr = async (table: Table, format: 'png' | 'pdf') => {
    try {
      const blob = await apiClient.downloadQrCode(table.id, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `table-${table.tableNumber}-qr.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert('Lỗi khi tải mã QR: ' + err.message);
    }
  };

  return (
    <Container
      title="Danh sách bàn ăn"
      actions={
        <div className="flex gap-3">
          <ContentButton
            onClick={() => navigate(paths.dashboard.management.tables.qrPrints)}
            icon={IoPrintOutline}
          >
            In & Xuất QR
          </ContentButton>
          <AddButton
            className="bg-primary text-white border-primary hover:text-primary"
            onClick={handleCreateTable}
          >
            Thêm Bàn
          </AddButton>
        </div>
      }
    >
      <div className="relative flex w-full bg-background-light dark:bg-background-dark">
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Content */}
          <div>
            <div className="mx-auto max-w-400 flex flex-col">
              {/* Filters */}
              <div className="flex flex-col gap-4 bg-white dark:bg-[#1a1613] p-4 border border-[#f0eeeb] dark:border-[#332d29]">
                {/* Location Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  <button
                    onClick={() => setSelectedLocation('all')}
                    className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                      selectedLocation === 'all'
                        ? 'bg-primary text-white'
                        : 'bg-[#f5f2f0] dark:bg-[#2c2520] text-text-secondary hover:bg-[#e6e2de] dark:hover:bg-[#362e29]'
                    }`}
                  >
                    Tất cả
                  </button>
                  {locations.map((location) => (
                    <button
                      key={location}
                      onClick={() => setSelectedLocation(location!)}
                      className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        selectedLocation === location
                          ? 'bg-primary text-white'
                          : 'bg-[#f5f2f0] dark:bg-[#2c2520] text-text-secondary hover:bg-[#e6e2de] dark:hover:bg-[#362e29]'
                      }`}
                    >
                      {location}
                    </button>
                  ))}
                </div>

                {/* Search and Sort */}
                <div className="flex flex-col lg:flex-row gap-3">
                  <label className="flex h-11 flex-1 items-center gap-3 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] px-3 transition-all focus-within:ring-2 focus-within:ring-primary/50">
                    <span className="material-symbols-outlined text-text-secondary">search</span>
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-full w-full flex-1 bg-transparent text-text-main dark:text-white placeholder:text-text-secondary focus:outline-none text-sm"
                      placeholder="Tìm kiếm theo tên bàn, khu vực..."
                    />
                  </label>
                  <div className="flex gap-3">
                    <select
                      value={filters.status || 'all'}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          status: e.target.value === 'all' ? undefined : (e.target.value as any),
                        })
                      }
                      className="h-11 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] px-4 text-sm font-medium text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="all">Tất cả trạng thái</option>
                      <option value="available">Trống</option>
                      <option value="occupied">Đang phục vụ</option>
                      <option value="reserved">Đã đặt trước</option>
                      <option value="inactive">Ngừng hoạt động</option>
                    </select>
                    <select
                      value={`${filters.sortBy}-${filters.sortOrder}`}
                      onChange={(e) => {
                        const [sortBy, sortOrder] = e.target.value.split('-');
                        setFilters({
                          ...filters,
                          sortBy: sortBy as any,
                          sortOrder: sortOrder as any,
                        });
                      }}
                      className="h-11 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] px-4 text-sm font-medium text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="tableNumber-ASC">Tên: A-Z</option>
                      <option value="tableNumber-DESC">Tên: Z-A</option>
                      <option value="capacity-ASC">Sức chứa: Thấp-Cao</option>
                      <option value="capacity-DESC">Sức chứa: Cao-Thấp</option>
                      <option value="createdAt-DESC">Mới nhất</option>
                      <option value="createdAt-ASC">Cũ nhất</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Tables Grid */}
              {loading ? (
                <div className="flex justify-center items-center py-20">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-text-secondary">Đang tải...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="flex justify-center items-center py-20">
                  <div className="text-center text-red-600">
                    <span className="material-symbols-outlined text-6xl mb-4">error</span>
                    <p>{error}</p>
                    <button onClick={fetchTables} className="mt-4 text-primary hover:underline">
                      Thử lại
                    </button>
                  </div>
                </div>
              ) : filteredTables.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-[#e6e2de] dark:border-[#332d29] rounded-3xl bg-white/50 dark:bg-[#1a1613]/50">
                  <div className="size-32 bg-[#f5f2f0] dark:bg-[#2c2520] rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <span className="material-symbols-outlined text-6xl text-text-secondary/50">
                      table_restaurant
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-text-main dark:text-white mb-2">
                    {searchQuery || selectedLocation !== 'all'
                      ? 'Không tìm thấy bàn nào'
                      : 'Chưa có bàn nào được tạo'}
                  </h3>
                  <p className="text-text-secondary max-w-sm mb-8">
                    {searchQuery || selectedLocation !== 'all'
                      ? 'Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác'
                      : 'Hệ thống quản lý bàn đang trống. Hãy bắt đầu bằng cách thêm bàn đầu tiên.'}
                  </p>
                  <button
                    onClick={handleCreateTable}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-8 text-white text-base font-bold shadow-lg hover:bg-[#e0650f] transition-all transform hover:scale-105"
                  >
                    <span className="material-symbols-outlined text-[24px]">add</span>
                    <span>Thêm bàn đầu tiên của bạn</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
                  {filteredTables.map((table) => (
                    <TableCard
                      key={table.id}
                      table={table}
                      onEdit={handleEditTable}
                      onToggleStatus={handleToggleStatus}
                    />
                  ))}
                  {/* Add New Card */}
                  <div
                    onClick={handleCreateTable}
                    className="group flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#f5f2f0] dark:bg-[#231e1a] p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-primary hover:bg-orange-50 dark:hover:bg-orange-900/10 cursor-pointer transition-all h-full min-h-[180px]"
                  >
                    <div className="size-12 rounded-full bg-white dark:bg-[#2c2520] flex items-center justify-center shadow-sm group-hover:bg-primary transition-colors">
                      <span className="material-symbols-outlined text-gray-400 group-hover:text-white text-[28px]">
                        add
                      </span>
                    </div>
                    <span className="text-sm font-bold text-text-secondary group-hover:text-primary transition-colors">
                      Tạo bàn mới
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side Panel & Modals */}
        {showFormPanel && (
          <TableFormPanel
            table={selectedTable}
            onClose={() => {
              setShowFormPanel(false);
              setSelectedTable(null);
            }}
            onSuccess={fetchTables}
          />
        )}
        {showQrModal && selectedTable && (
          <QrCodeModal
            table={selectedTable}
            onClose={() => setShowQrModal(false)}
            onDownload={handleDownloadQr}
          />
        )}
      </div>
    </Container>
  );
}

// Table Card Component
function TableCard({
  table,
  onEdit,
  onToggleStatus,
}: {
  table: Table;
  onEdit: (table: Table) => void;
  onToggleStatus: (table: Table) => void;
}) {
  const navigate = useNavigate();
  const hasQr = !!table.qrToken;

  // Status display config
  const statusConfig: Record<
    string,
    { label: string; bgClass: string; textClass: string; dotClass: string }
  > = {
    available: {
      label: 'Trống',
      bgClass: 'bg-[#f0fdf4] dark:bg-[#14532d]/20',
      textClass: 'text-[#166534] dark:text-[#4ade80]',
      dotClass: 'bg-[#166534] dark:bg-[#4ade80]',
    },
    occupied: {
      label: 'Đang phục vụ',
      bgClass: 'bg-orange-100 dark:bg-orange-900/20',
      textClass: 'text-orange-600 dark:text-orange-400',
      dotClass: 'bg-orange-500',
    },
    reserved: {
      label: 'Đã đặt trước',
      bgClass: 'bg-blue-100 dark:bg-blue-900/20',
      textClass: 'text-blue-600 dark:text-blue-400',
      dotClass: 'bg-blue-500',
    },
    inactive: {
      label: 'Ngừng hoạt động',
      bgClass: 'bg-gray-200 dark:bg-gray-700',
      textClass: 'text-gray-600 dark:text-gray-300',
      dotClass: 'bg-gray-500',
    },
  };

  const currentStatus = statusConfig[table.status] || statusConfig.available;
  const isInactive = table.status === 'inactive';

  return (
    <div
      className={`group relative flex flex-col justify-between gap-3 rounded-2xl p-4 shadow-sm border transition-all cursor-pointer h-full ${
        !isInactive
          ? 'bg-white dark:bg-[#1a1613] border-transparent hover:border-primary/50 hover:shadow-md'
          : 'bg-[#f8f7f5] dark:bg-[#231e1a] border-dashed border-gray-300 dark:border-gray-700'
      }`}
    >
      <div className={isInactive ? 'opacity-70' : ''}>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-text-main dark:text-white">{table.tableNumber}</h3>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${currentStatus.bgClass} ${currentStatus.textClass}`}
          >
            <span className={`size-2 rounded-full ${currentStatus.dotClass}`}></span>
            {currentStatus.label}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span className="material-symbols-outlined text-[18px]">grid_view</span>
            <span>Khu vực: {table.location || 'Chưa đặt'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span className="material-symbols-outlined text-[18px]">chair</span>
            <span>Sức chứa: {table.capacity} Ghế</span>
          </div>
        </div>
      </div>
      <div
        className={`pt-3 border-t mt-1 ${!isInactive ? 'border-[#f5f2f0] dark:border-[#332d29]' : 'border-gray-200 dark:border-gray-700 opacity-70'}`}
      >
        <div className="flex items-center justify-between">
          <div
            className={`flex items-center gap-1.5 text-xs font-medium ${hasQr ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {hasQr ? 'qr_code_2' : 'no_photography'}
            </span>
            <span>{hasQr ? 'Đã tạo QR' : 'Chưa tạo QR'}</span>
          </div>
          {hasQr && table.qrTokenCreatedAt && (
            <span className="text-[10px] text-text-secondary bg-[#f5f2f0] dark:bg-[#2c2520] px-2 py-0.5 rounded-full">
              {new Date(table.qrTokenCreatedAt).toLocaleDateString('vi-VN')}
            </span>
          )}
        </div>
      </div>

      {/* Hover Actions */}
      <div className="absolute inset-0 z-10 flex items-center justify-center gap-3 rounded-2xl bg-white/30 dark:bg-[#1a1613]/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200">
        {!isInactive && (
          <button
            onClick={() => navigate(paths.dashboard.management.tables.qrDetail(table.id))}
            title="Chi tiết QR"
            className="flex items-center justify-center size-10 rounded-xl bg-primary text-white shadow-sm hover:bg-[#d85e0b] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">qr_code</span>
          </button>
        )}
        <button
          onClick={() => onEdit(table)}
          title="Chỉnh sửa"
          className="flex items-center justify-center size-10 rounded-xl bg-white dark:bg-[#2c2520] border border-gray-200 dark:border-gray-700 text-text-main dark:text-white hover:text-primary hover:border-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">edit</span>
        </button>
        <button
          onClick={() => onToggleStatus(table)}
          title={!isInactive ? 'Vô hiệu hóa' : 'Kích hoạt'}
          className={`flex items-center justify-center size-10 rounded-xl border transition-colors ${
            !isInactive
              ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 hover:bg-red-100'
              : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-600 hover:bg-green-100'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {!isInactive ? 'block' : 'power_settings_new'}
          </span>
        </button>
      </div>
    </div>
  );
}
