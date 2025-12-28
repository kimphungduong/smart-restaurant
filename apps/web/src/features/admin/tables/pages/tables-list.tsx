import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/api-client';
import type { Table, TableFilters } from '@/types/table.types';
import QrCodeModal from '../components/qr-code-modal';
import TableFormPanel from '../components/table-form-panel';

export default function AdminTablesPage() {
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
    const newStatus = table.status === 'active' ? 'inactive' : 'active';
    const confirmMsg =
      newStatus === 'inactive'
        ? `Bạn có chắc muốn vô hiệu hóa bàn ${table.tableNumber}?`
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
    <div className="relative flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar currentPage="tables" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-background-light dark:bg-background-dark">
        {/* Header */}
        <AdminHeader />

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="mx-auto max-w-[1200px] flex flex-col gap-6">
            {/* Page Title */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-text-main dark:text-white text-3xl font-black leading-tight tracking-[-0.033em]">
                  Tổng quan Bàn & Khu vực
                </h1>
                <p className="text-text-secondary text-base font-normal">
                  Quản lý danh sách bàn, trạng thái hoạt động và mã QR
                </p>
              </div>
              <div className="flex gap-3">
                <div className="relative group">
                  <button
                    onClick={() => navigate('/admin/tables/print')}
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white dark:bg-[#2c2520] border border-[#e6e2de] dark:border-[#443d38] px-4 text-text-main dark:text-white text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-[#362e29] transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px]">print</span>
                    <span className="hidden sm:inline">In & Xuất QR</span>
                  </button>
                </div>
                <button
                  onClick={handleCreateTable}
                  className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-white text-sm font-bold shadow-md hover:bg-[#e0650f] transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">add</span>
                  <span>Thêm Bàn</span>
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 bg-white dark:bg-[#1a1613] p-4 rounded-2xl shadow-sm border border-[#f0eeeb] dark:border-[#332d29]">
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
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
      </main>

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
  const isActive = table.status === 'active';
  const hasQr = !!table.qrToken;

  return (
    <div
      className={`group relative flex flex-col justify-between gap-3 rounded-2xl p-4 shadow-sm border transition-all cursor-pointer h-full ${
        isActive
          ? 'bg-white dark:bg-[#1a1613] border-transparent hover:border-primary/50 hover:shadow-md'
          : 'bg-[#f8f7f5] dark:bg-[#231e1a] border-dashed border-gray-300 dark:border-gray-700'
      }`}
    >
      <div className={isActive ? '' : 'opacity-70'}>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-text-main dark:text-white">{table.tableNumber}</h3>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
              isActive
                ? 'bg-[#f0fdf4] dark:bg-[#14532d]/20 text-[#166534] dark:text-[#4ade80]'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            <span
              className={`size-2 rounded-full ${isActive ? 'bg-[#166534] dark:bg-[#4ade80]' : 'bg-gray-500'}`}
            ></span>
            {isActive ? 'Active' : 'Inactive'}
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
        className={`pt-3 border-t mt-1 ${isActive ? 'border-[#f5f2f0] dark:border-[#332d29]' : 'border-gray-200 dark:border-gray-700 opacity-70'}`}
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
        {isActive && (
          <button
            onClick={() => navigate(`/admin/tables/${table.id}/qr`)}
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
          title={isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
          className={`flex items-center justify-center size-10 rounded-xl border transition-colors ${
            isActive
              ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 hover:bg-red-100'
              : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-600 hover:bg-green-100'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isActive ? 'block' : 'power_settings_new'}
          </span>
        </button>
      </div>
    </div>
  );
}

// Placeholder components (will be implemented next)
function AdminSidebar({ currentPage }: { currentPage: string }) {
  return (
    <aside className="hidden w-64 flex-col border-r border-[#f5f2f0] bg-white dark:bg-[#1a1613] dark:border-[#332d29] lg:flex">
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 px-2 py-2">
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 shadow-sm"
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0KmNnQcyWexA0PkWtSQz0e5rkasjrf7geHULsavU9Bs088jrlm8Z2OFYQUWhzemH8jqLPcuW8QiHNbja-d7lyiWYSPg81rfBsoR5WTNMEFpY-AJ64PRKX7XTzpeDdPAg7vH59cCgxNyImnXtJGVG7H6nHssHahGxEPKeWR8lOh7JrrtZ2hqxz7UvizLMg5ZuSg-WDbPSUWy2Z5BBSOdQmb_Xo3sOJkJcjVkQcfSPH72mGAT4uaHwK1iSUdtveb9DeaisXFKwdY0o')",
              }}
            ></div>
            <div className="flex flex-col justify-center">
              <h1 className="text-text-main dark:text-white text-base font-bold leading-normal">
                Smart Restaurant
              </h1>
              <p className="text-text-secondary text-xs font-normal leading-normal">Admin Panel</p>
            </div>
          </div>
          <nav className="flex flex-col gap-2 mt-4">
            <a
              href="/admin"
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f5f2f0] dark:hover:bg-[#2c2520] transition-colors"
            >
              <span className="material-symbols-outlined text-text-main dark:text-gray-300">
                dashboard
              </span>
              <p className="text-text-main dark:text-gray-300 text-sm font-medium leading-normal">
                Tổng quan
              </p>
            </a>
            <a
              href="/admin/menu"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                currentPage === 'menu'
                  ? 'bg-primary/10 dark:bg-primary/20'
                  : 'hover:bg-[#f5f2f0] dark:hover:bg-[#2c2520]'
              }`}
            >
              <span
                className={`material-symbols-outlined ${currentPage === 'menu' ? 'icon-filled text-primary' : 'text-text-main dark:text-gray-300'}`}
              >
                restaurant_menu
              </span>
              <p
                className={`text-sm leading-normal ${currentPage === 'menu' ? 'text-primary font-bold' : 'text-text-main dark:text-gray-300 font-medium'}`}
              >
                Thực đơn
              </p>
            </a>
            <a
              href="/admin/tables"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                currentPage === 'tables'
                  ? 'bg-primary/10 dark:bg-primary/20'
                  : 'hover:bg-[#f5f2f0] dark:hover:bg-[#2c2520]'
              }`}
            >
              <span
                className={`material-symbols-outlined ${currentPage === 'tables' ? 'icon-filled text-primary' : 'text-text-main dark:text-gray-300'}`}
              >
                table_restaurant
              </span>
              <p
                className={`text-sm leading-normal ${currentPage === 'tables' ? 'text-primary font-bold' : 'text-text-main dark:text-gray-300 font-medium'}`}
              >
                Quản lý Bàn
              </p>
            </a>
          </nav>
        </div>
      </div>
    </aside>
  );
}

function AdminHeader() {
  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f5f2f0] dark:border-[#332d29] bg-white dark:bg-[#1a1613] px-6 py-3 sticky top-0 z-20">
      <div className="flex items-center gap-4 text-text-main dark:text-white">
        <h2 className="text-text-main dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
          Admin Panel
        </h2>
      </div>
      <div className="flex flex-1 justify-end gap-4 items-center">
        <div className="flex gap-2">
          <button className="flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
          </button>
        </div>
      </div>
    </header>
  );
}
