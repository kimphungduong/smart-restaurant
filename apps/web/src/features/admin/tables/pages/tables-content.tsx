import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/api-client';
import type { Table, TableFilters } from '@/types/table.types';
import QrCodeModal from '../components/qr-code-modal';
import TableFormPanel from '../components/table-form-panel';

export default function TablesContent() {
  const navigate = useNavigate();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TableFilters>({ sortBy: 'tableNumber', sortOrder: 'ASC' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  const [showFormPanel, setShowFormPanel] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);

  const fetchTables = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.getTables(filters);
      setTables(data);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách bàn');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, [filters]);

  const filteredTables = tables.filter((table) => {
    const matchesSearch =
      table.tableNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      table.location?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = selectedLocation === 'all' || table.location === selectedLocation;
    return matchesSearch && matchesLocation;
  });

  const locations = Array.from(new Set(tables.map((t) => t.location).filter(Boolean)));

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
    if (
      !confirm(
        `Bạn có chắc muốn ${newStatus === 'inactive' ? 'vô hiệu hóa' : 'kích hoạt'} bàn ${table.tableNumber}?`
      )
    )
      return;
    try {
      await apiClient.updateTableStatus(table.id, newStatus);
      fetchTables();
    } catch (err: any) {
      alert('Lỗi: ' + err.message);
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
      alert('Lỗi: ' + err.message);
    }
  };

  return (
    <>
      <div className="p-4 md:p-8 scroll-smooth">
        <div className="mx-auto max-w-[1200px] flex flex-col gap-6">
          {/* Page Title */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-[#181411] text-3xl font-black leading-tight tracking-[-0.033em]">
                Tổng quan Bàn & Khu vực
              </h1>
              <p className="text-[#8c725f] text-base font-normal">
                Quản lý danh sách bàn, trạng thái hoạt động và mã QR
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/admin/tables/print')}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold shadow-sm hover:bg-gray-50"
              >
                <span className="material-symbols-outlined text-[20px]">print</span>
                <span className="hidden sm:inline">In & Xuất QR</span>
              </button>
              <button
                onClick={handleCreateTable}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-white text-sm font-bold shadow-md hover:bg-[#e0650f]"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                <span>Thêm Bàn</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-4 bg-white p-4 rounded-2xl shadow-sm border border-[#f0eeeb]">
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedLocation('all')}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition-colors ${selectedLocation === 'all' ? 'bg-primary text-white' : 'bg-[#f5f2f0] text-[#8c725f] hover:bg-[#e6e2de]'}`}
              >
                Tất cả
              </button>
              {locations.map((location) => (
                <button
                  key={location}
                  onClick={() => setSelectedLocation(location!)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${selectedLocation === location ? 'bg-primary text-white' : 'bg-[#f5f2f0] text-[#8c725f] hover:bg-[#e6e2de]'}`}
                >
                  {location}
                </button>
              ))}
            </div>
            <div className="flex flex-col lg:flex-row gap-3">
              <label className="flex h-11 flex-1 items-center gap-3 rounded-xl bg-[#f5f2f0] px-3 focus-within:ring-2 focus-within:ring-primary/50">
                <span className="material-symbols-outlined text-[#8c725f]">search</span>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-full w-full flex-1 bg-transparent text-[#181411] placeholder:text-[#8c725f] focus:outline-none text-sm"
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
                  className="h-11 rounded-xl bg-[#f5f2f0] px-4 text-sm font-medium text-[#181411] focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <select
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('-');
                    setFilters({ ...filters, sortBy: sortBy as any, sortOrder: sortOrder as any });
                  }}
                  className="h-11 rounded-xl bg-[#f5f2f0] px-4 text-sm font-medium text-[#181411] focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="tableNumber-ASC">Tên: A-Z</option>
                  <option value="tableNumber-DESC">Tên: Z-A</option>
                  <option value="capacity-ASC">Sức chứa: Thấp-Cao</option>
                  <option value="capacity-DESC">Sức chứa: Cao-Thấp</option>
                  <option value="createdAt-DESC">Mới nhất</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tables Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-[#8c725f]">Đang tải...</p>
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
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-[#e6e2de] rounded-3xl bg-white/50">
              <div className="size-32 bg-[#f5f2f0] rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-6xl text-[#8c725f]/50">
                  table_restaurant
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#181411] mb-2">
                {searchQuery || selectedLocation !== 'all'
                  ? 'Không tìm thấy bàn nào'
                  : 'Chưa có bàn nào được tạo'}
              </h3>
              <p className="text-[#8c725f] max-w-sm mb-8">
                {searchQuery || selectedLocation !== 'all'
                  ? 'Thử thay đổi bộ lọc'
                  : 'Hãy bắt đầu bằng cách thêm bàn đầu tiên.'}
              </p>
              <button
                onClick={handleCreateTable}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-8 text-white text-base font-bold shadow-lg hover:bg-[#e0650f]"
              >
                <span className="material-symbols-outlined text-[24px]">add</span>
                <span>Thêm bàn đầu tiên</span>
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
              <div
                onClick={handleCreateTable}
                className="group flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#f5f2f0] p-4 border-2 border-dashed border-gray-300 hover:border-primary hover:bg-orange-50 cursor-pointer transition-all h-full min-h-[180px]"
              >
                <div className="size-12 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:bg-primary transition-colors">
                  <span className="material-symbols-outlined text-gray-400 group-hover:text-white text-[28px]">
                    add
                  </span>
                </div>
                <span className="text-sm font-bold text-[#8c725f] group-hover:text-primary transition-colors">
                  Tạo bàn mới
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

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
    </>
  );
}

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
      className={`group relative flex flex-col justify-between gap-3 rounded-2xl p-4 shadow-sm border transition-all cursor-pointer h-full ${isActive ? 'bg-white border-transparent hover:border-primary/50 hover:shadow-md' : 'bg-[#f8f7f5] border-dashed border-gray-300'}`}
    >
      <div className={isActive ? '' : 'opacity-70'}>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-[#181411]">{table.tableNumber}</h3>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${isActive ? 'bg-[#f0fdf4] text-[#166534]' : 'bg-gray-200 text-gray-600'}`}
          >
            <span
              className={`size-2 rounded-full ${isActive ? 'bg-[#166534]' : 'bg-gray-500'}`}
            ></span>{' '}
            {isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-sm text-[#8c725f]">
            <span className="material-symbols-outlined text-[18px]">grid_view</span>
            <span>Khu vực: {table.location || 'Chưa đặt'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#8c725f]">
            <span className="material-symbols-outlined text-[18px]">chair</span>
            <span>Sức chứa: {table.capacity} Ghế</span>
          </div>
        </div>
      </div>
      <div
        className={`pt-3 border-t mt-1 ${isActive ? 'border-[#f5f2f0]' : 'border-gray-200 opacity-70'}`}
      >
        <div className="flex items-center justify-between">
          <div
            className={`flex items-center gap-1.5 text-xs font-medium ${hasQr ? 'text-blue-600' : 'text-orange-600'}`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {hasQr ? 'qr_code_2' : 'no_photography'}
            </span>
            <span>{hasQr ? 'Đã tạo QR' : 'Chưa tạo QR'}</span>
          </div>
          {hasQr && table.qrTokenCreatedAt && (
            <span className="text-[10px] text-[#8c725f] bg-[#f5f2f0] px-2 py-0.5 rounded-full">
              {new Date(table.qrTokenCreatedAt).toLocaleDateString('vi-VN')}
            </span>
          )}
        </div>
      </div>
      <div className="absolute inset-0 z-10 flex items-center justify-center gap-3 rounded-2xl bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all">
        {isActive && (
          <button
            onClick={() => navigate(`/admin/tables/${table.id}/qr`)}
            className="flex items-center justify-center size-10 rounded-xl bg-primary text-white shadow-sm hover:bg-[#d85e0b]"
          >
            <span className="material-symbols-outlined text-[20px]">qr_code</span>
          </button>
        )}
        <button
          onClick={() => onEdit(table)}
          className="flex items-center justify-center size-10 rounded-xl bg-white border border-gray-200 text-[#181411] hover:text-primary hover:border-primary"
        >
          <span className="material-symbols-outlined text-[20px]">edit</span>
        </button>
        <button
          onClick={() => onToggleStatus(table)}
          className={`flex items-center justify-center size-10 rounded-xl border ${isActive ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100' : 'bg-green-50 border-green-200 text-green-600 hover:bg-green-100'}`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isActive ? 'block' : 'power_settings_new'}
          </span>
        </button>
      </div>
    </div>
  );
}
