import { useState } from 'react';
import { apiClient } from '@/services/api-client';
import type { Table, UpdateTableDto } from '@/types/table.types';

interface EditTableModalProps {
  table: Table;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditTableModal({ table, onClose, onSuccess }: EditTableModalProps) {
  const [formData, setFormData] = useState<UpdateTableDto>({
    tableNumber: table.tableNumber,
    capacity: table.capacity,
    location: table.location,
    description: table.description,
    status: table.status,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasChanges = () => {
    return (
      formData.tableNumber !== table.tableNumber ||
      formData.capacity !== table.capacity ||
      formData.location !== table.location ||
      formData.description !== table.description ||
      formData.status !== table.status
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.tableNumber?.trim()) {
      setError('Tên bàn không được để trống');
      return;
    }

    if (formData.capacity && (formData.capacity < 1 || formData.capacity > 20)) {
      setError('Sức chứa phải từ 1-20 ghế');
      return;
    }

    if (!hasChanges()) {
      setError('Không có thay đổi nào để lưu');
      return;
    }

    try {
      setLoading(true);
      await apiClient.updateTable(table.id, formData);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Không thể cập nhật bàn');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#1a1613] rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#f5f2f0] dark:border-[#332d29]">
          <div>
            <h2 className="text-2xl font-bold text-text-main dark:text-white">Chỉnh sửa Bàn</h2>
            <p className="text-sm text-text-secondary mt-1">ID: {table.id.slice(0, 8)}...</p>
          </div>
          <button
            onClick={onClose}
            className="size-10 flex items-center justify-center rounded-lg hover:bg-[#f5f2f0] dark:hover:bg-[#2c2520] transition-colors"
          >
            <span className="material-symbols-outlined text-text-secondary">close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-red-600 dark:text-red-400">error</span>
              <p className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</p>
            </div>
          )}

          {/* Table Number */}
          <div>
            <label className="block text-sm font-medium text-text-main dark:text-white mb-2">
              Tên bàn <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.tableNumber}
              onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
              placeholder="VD: A1, T-01, VIP-01"
              className="w-full h-11 px-4 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              required
            />
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-sm font-medium text-text-main dark:text-white mb-2">
              Sức chứa (số ghế) <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, capacity: Math.max(1, (formData.capacity || 1) - 1) })}
                className="size-10 flex items-center justify-center rounded-lg bg-[#f5f2f0] dark:bg-[#2c2520] hover:bg-[#e6e2de] dark:hover:bg-[#362e29] transition-colors"
              >
                <span className="material-symbols-outlined">remove</span>
              </button>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                min="1"
                max="20"
                className="flex-1 h-11 px-4 text-center rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setFormData({ ...formData, capacity: Math.min(20, (formData.capacity || 1) + 1) })}
                className="size-10 flex items-center justify-center rounded-lg bg-[#f5f2f0] dark:bg-[#2c2520] hover:bg-[#e6e2de] dark:hover:bg-[#362e29] transition-colors"
              >
                <span className="material-symbols-outlined">add</span>
              </button>
            </div>
            <p className="text-xs text-text-secondary mt-1">Tối đa 20 ghế</p>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-text-main dark:text-white mb-2">Khu vực</label>
            <select
              value={formData.location || ''}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full h-11 px-4 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            >
              <option value="">Chọn khu vực</option>
              <option value="Indoor">Indoor (Trong nhà)</option>
              <option value="Outdoor">Outdoor (Ngoài trời)</option>
              <option value="VIP Room">VIP Room (Phòng VIP)</option>
              <option value="Patio">Patio (Sân thượng)</option>
              <option value="Bar Area">Bar Area (Quầy bar)</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-text-main dark:text-white mb-2">Mô tả</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ghi chú hoặc mô tả về bàn..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-text-main dark:text-white mb-2">Trạng thái</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, status: 'active' })}
                className={`flex-1 h-11 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
                  formData.status === 'active'
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-2 border-green-500'
                    : 'bg-[#f5f2f0] dark:bg-[#2c2520] text-text-secondary border-2 border-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">check_circle</span>
                Active
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, status: 'inactive' })}
                className={`flex-1 h-11 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
                  formData.status === 'inactive'
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400 border-2 border-gray-500'
                    : 'bg-[#f5f2f0] dark:bg-[#2c2520] text-text-secondary border-2 border-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">cancel</span>
                Inactive
              </button>
            </div>
          </div>

          {/* QR Info */}
          {table.qrToken && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 mb-2">
                <span className="material-symbols-outlined text-[20px]">info</span>
                <span className="text-sm font-medium">Thông tin mã QR</span>
              </div>
              <p className="text-xs text-blue-600 dark:text-blue-300">
                Mã QR đã được tạo vào {new Date(table.qrTokenCreatedAt!).toLocaleString('vi-VN')}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                Nếu thay đổi thông tin bàn, bạn nên tạo lại mã QR để đảm bảo dữ liệu chính xác.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white font-medium hover:bg-[#e6e2de] dark:hover:bg-[#362e29] transition-colors"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-primary text-white font-bold hover:bg-[#e0650f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              disabled={loading || !hasChanges()}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Đang lưu...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">save</span>
                  Lưu thay đổi
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
