import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { apiClient } from '@/services/api-client';
import type { Table, CreateTableDto, UpdateTableDto } from '@/types/table.types';

interface TableFormPanelProps {
  table?: Table | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TableFormPanel({ table, onClose, onSuccess }: TableFormPanelProps) {
  const isEditMode = !!table;
  
  const [formData, setFormData] = useState<CreateTableDto & { description?: string }>({
    tableNumber: table?.tableNumber || '',
    capacity: table?.capacity || 4,
    location: table?.location || '',
    description: table?.description || '',
    status: table?.status || 'active',
  });

  const [autoGenerateQr, setAutoGenerateQr] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrPreview, setQrPreview] = useState<string>('');
  const [nameValidation, setNameValidation] = useState<{ valid: boolean; message: string } | null>(null);
  const [checkingName, setCheckingName] = useState(false);

  // Generate QR preview
  useEffect(() => {
    generateQrPreview();
  }, [formData.tableNumber]);

  // Validate table name
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.tableNumber.trim()) {
        validateTableName();
      } else {
        setNameValidation(null);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [formData.tableNumber]);

  const generateQrPreview = async () => {
    if (!formData.tableNumber) return;

    try {
      const dummyUrl = `${window.location.origin}/menu?table=${encodeURIComponent(formData.tableNumber)}`;
      const dataUrl = await QRCode.toDataURL(dummyUrl, {
        errorCorrectionLevel: 'H',
        width: 256,
        margin: 1,
      });
      setQrPreview(dataUrl);
    } catch (err) {
      console.error('Error generating QR preview:', err);
    }
  };

  const validateTableName = async () => {
    if (!formData.tableNumber.trim()) {
      setNameValidation(null);
      return;
    }

    setCheckingName(true);
    try {
      const tables = await apiClient.getTables();
      const isDuplicate = tables.some(
        (t: Table) => 
          t.tableNumber.toLowerCase() === formData.tableNumber.toLowerCase() && 
          (!isEditMode || t.id !== table.id)
      );

      if (isDuplicate) {
        setNameValidation({
          valid: false,
          message: 'Tên bàn đã tồn tại. Vui lòng chọn tên khác.',
        });
      } else {
        setNameValidation({
          valid: true,
          message: 'Tên bàn hợp lệ và chưa được sử dụng.',
        });
      }
    } catch (err) {
      console.error('Error validating table name:', err);
    } finally {
      setCheckingName(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.tableNumber.trim()) {
      setError('Tên bàn không được để trống');
      return;
    }

    if (nameValidation && !nameValidation.valid) {
      setError('Tên bàn không hợp lệ');
      return;
    }

    if (formData.capacity < 1 || formData.capacity > 20) {
      setError('Sức chứa phải từ 1-20 khách');
      return;
    }

    try {
      setLoading(true);
      
      if (isEditMode) {
        // Update existing table
        const updateData: UpdateTableDto = {
          tableNumber: formData.tableNumber,
          capacity: formData.capacity,
          location: formData.location || undefined,
          description: formData.description || undefined,
          status: formData.status,
        };
        await apiClient.updateTable(table.id, updateData);
        
        // Generate QR if requested
        if (autoGenerateQr) {
          await apiClient.generateQrCode(table.id);
        }
      } else {
        // Create new table
        const newTable = await apiClient.createTable(formData);
        
        // Generate QR if requested
        if (autoGenerateQr) {
          await apiClient.generateQrCode(newTable.id);
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Không thể lưu bàn');
    } finally {
      setLoading(false);
    }
  };

  const predefinedAreas = [
    'Tầng 1 - Sảnh chính',
    'Tầng 2 - Phòng lạnh',
    'Sân vườn',
    'Phòng VIP',
    'Ban công',
    'Indoor',
    'Outdoor',
    'Patio',
    'Bar Area',
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity duration-300">
      <div className="relative w-full max-w-[1000px] bg-white dark:bg-[#1e1e1e] h-full shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-[#e6dfdb] dark:border-gray-700 bg-white dark:bg-[#1e1e1e] shrink-0 z-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#181411] dark:text-white">
              {isEditMode ? 'Chỉnh sửa Bàn' : 'Thêm Bàn Mới'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Quản lý thông tin bàn và mã QR đặt món
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500"
            type="button"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#f8f7f5] dark:bg-[#121212]">
          <div className="flex flex-col lg:flex-row h-full">
            {/* Left: Form */}
            <div className="flex-1 p-8 lg:p-10 border-r border-[#e6dfdb] dark:border-gray-700 bg-white dark:bg-[#1e1e1e]">
              <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-[520px]">
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
                    <span className="material-symbols-outlined text-red-600 dark:text-red-400">error</span>
                    <p className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</p>
                  </div>
                )}

                {/* Table Number */}
                <div className="flex flex-col gap-2">
                  <label className="text-[#181411] dark:text-gray-200 text-sm font-semibold flex items-center gap-1">
                    Số/Tên bàn <span className="text-red-500">*</span>
                    {checkingName && (
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-primary border-t-transparent ml-1"></div>
                    )}
                    {nameValidation?.valid && (
                      <span className="material-symbols-outlined text-green-500 text-base" title="Tên hợp lệ">
                        check_circle
                      </span>
                    )}
                  </label>
                  <div className="relative group">
                    <input
                      autoFocus
                      type="text"
                      value={formData.tableNumber}
                      onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                      className={`w-full rounded-xl border h-12 px-4 text-[#181411] dark:text-white placeholder-[#8c725f] dark:placeholder-gray-500 focus:outline-none focus:ring-1 transition-all font-normal ${
                        nameValidation?.valid
                          ? 'border-green-500 dark:border-green-600 bg-green-50/10 dark:bg-green-900/10 focus:border-green-500 focus:ring-green-500'
                          : nameValidation?.valid === false
                          ? 'border-red-500 dark:border-red-600 bg-red-50/10 dark:bg-red-900/10 focus:border-red-500 focus:ring-red-500'
                          : 'border-[#e6dfdb] dark:border-gray-600 bg-white dark:bg-[#2d2d2d] focus:border-primary focus:ring-primary'
                      }`}
                      placeholder="Vd: Bàn 10, A1, VIP-01"
                      required
                    />
                    {nameValidation?.valid && (
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-green-500 pointer-events-none text-xl">
                        verified
                      </span>
                    )}
                    {nameValidation?.valid === false && (
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none text-xl">
                        error
                      </span>
                    )}
                  </div>
                  {nameValidation && (
                    <p
                      className={`text-xs flex items-center gap-1 ${
                        nameValidation.valid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {nameValidation.message}
                    </p>
                  )}
                </div>

                {/* Location and Capacity */}
                <div className="flex gap-4">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[#181411] dark:text-gray-200 text-sm font-semibold">Khu vực/Vùng</label>
                    <div className="relative">
                      <input
                        list="areas"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full rounded-xl border border-[#e6dfdb] dark:border-gray-600 bg-white dark:bg-[#2d2d2d] h-12 px-4 text-[#181411] dark:text-white placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-normal"
                        placeholder="Chọn hoặc nhập mới..."
                      />
                      <datalist id="areas">
                        {predefinedAreas.map((area) => (
                          <option key={area} value={area} />
                        ))}
                      </datalist>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                        <span className="material-symbols-outlined text-gray-400 text-xl">arrow_drop_down</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-1/3 flex flex-col gap-2">
                    <label className="text-[#181411] dark:text-gray-200 text-sm font-semibold">
                      Sức chứa <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                        className="w-full rounded-xl border border-[#e6dfdb] dark:border-gray-600 bg-white dark:bg-[#2d2d2d] h-12 px-4 text-[#181411] dark:text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-normal peer invalid:border-red-500 invalid:text-red-600"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">1-20 khách</p>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, capacity: Math.min(20, formData.capacity + 1) })}
                          className="text-gray-400 hover:text-primary leading-none"
                        >
                          <span className="material-symbols-outlined text-base">arrow_drop_up</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, capacity: Math.max(1, formData.capacity - 1) })}
                          className="text-gray-400 hover:text-primary leading-none"
                        >
                          <span className="material-symbols-outlined text-base">arrow_drop_down</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                  <label className="text-[#181411] dark:text-gray-200 text-sm font-semibold">
                    Mô tả <span className="text-gray-400 font-normal text-xs ml-1">(Tùy chọn)</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full rounded-xl border border-[#e6dfdb] dark:border-gray-600 bg-white dark:bg-[#2d2d2d] min-h-[100px] p-4 text-[#181411] dark:text-white placeholder-[#8c725f] dark:placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-normal resize-none"
                    placeholder="Vd: Bàn gần cửa sổ, view đẹp, thích hợp cho cặp đôi..."
                  />
                </div>

                <div className="h-px bg-gray-100 dark:bg-gray-800 my-2"></div>

                {/* Status Toggle */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#2d2d2d] rounded-xl border border-[#e6dfdb] dark:border-gray-700">
                    <div className="flex flex-col">
                      <span className="text-[#181411] dark:text-white font-semibold text-sm">
                        Trạng thái hoạt động
                      </span>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">
                        Bật để cho phép nhận đơn đặt món
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.status === 'active'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 'active' : 'inactive' })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  {/* Warning Note */}
                  <div className="flex gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
                    <span className="material-symbols-outlined text-blue-500 text-xl shrink-0">info</span>
                    <p className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
                      <strong>Lưu ý:</strong> Khi bạn tắt trạng thái hoạt động, hệ thống sẽ tự động kiểm tra. Nếu bàn
                      đang có đơn hàng chưa hoàn tất, bạn sẽ nhận được cảnh báo xác nhận trước khi lưu.
                    </p>
                  </div>
                </div>

                {/* Auto Generate QR */}
                <label className="flex items-start gap-3 p-4 rounded-xl border border-dashed border-[#e6dfdb] dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-[#2d2d2d] transition-colors">
                  <div className="relative flex items-center pt-0.5">
                    <input
                      type="checkbox"
                      checked={autoGenerateQr}
                      onChange={(e) => setAutoGenerateQr(e.target.checked)}
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#181411] dark:text-white font-medium text-sm">
                      Tự động tạo mã QR khi lưu
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">
                      Hệ thống sẽ tạo mới và ghi đè QR code cũ (nếu có).
                    </span>
                  </div>
                </label>
              </form>
            </div>

            {/* Right: Preview */}
            <div className="w-full lg:w-[40%] bg-[#f8f7f5] dark:bg-[#121212] p-8 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
              <div className="relative flex flex-col items-center gap-6 w-full max-w-xs">
                <h3 className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">visibility</span>
                  Xem trước thẻ bàn
                </h3>

                {/* Preview Card */}
                <div className="w-full bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-800 transform transition-transform hover:scale-[1.02] duration-300">
                  <div className="bg-primary/10 h-28 flex flex-col items-center justify-center p-6 relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                    <div className="flex items-center gap-2 text-primary font-bold text-lg">
                      <span className="material-symbols-outlined">restaurant_menu</span>
                      Smart Restaurant
                    </div>
                  </div>

                  <div className="p-6 flex flex-col items-center -mt-10 relative z-10">
                    {/* QR Code Preview */}
                    <div className="bg-white p-2 rounded-xl shadow-md mb-4 border border-gray-100 dark:border-gray-700">
                      {qrPreview ? (
                        <img
                          src={qrPreview}
                          alt="Mã QR xem trước"
                          className="w-36 h-36 object-contain rounded-lg bg-white"
                        />
                      ) : (
                        <div className="w-36 h-36 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
                          <span className="material-symbols-outlined text-4xl text-gray-400">qr_code_2</span>
                        </div>
                      )}
                    </div>

                    <h1 className="text-2xl font-bold text-[#181411] dark:text-white mb-1">
                      {formData.tableNumber || 'Tên bàn'}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-5">
                      Khu vực: {formData.location || 'Chưa đặt'}
                    </p>

                    <div className="grid grid-cols-2 gap-3 w-full">
                      <div className="bg-gray-50 dark:bg-[#2d2d2d] rounded-lg p-3 flex flex-col items-center gap-1 border border-gray-100 dark:border-gray-700">
                        <span className="material-symbols-outlined text-gray-400 text-xl">group</span>
                        <span className="text-xs text-gray-600 dark:text-gray-300 font-semibold">
                          {formData.capacity} Khách
                        </span>
                      </div>
                      <div
                        className={`rounded-lg p-3 flex flex-col items-center gap-1 border ${
                          formData.status === 'active'
                            ? 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800/30'
                            : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-xl ${
                            formData.status === 'active' ? 'text-green-500' : 'text-gray-400'
                          }`}
                        >
                          {formData.status === 'active' ? 'check_circle' : 'cancel'}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            formData.status === 'active'
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          {formData.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 w-full pt-4 border-t border-dashed border-gray-200 dark:border-gray-700 text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
                        Quét để đặt món
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-center text-xs text-gray-400 max-w-[220px]">
                  Mẫu hiển thị khi in QR Code hoặc hiển thị trên ứng dụng của nhân viên.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#e6dfdb] dark:border-gray-700 bg-white dark:bg-[#1e1e1e] flex justify-end gap-3 shrink-0 z-10">
          <button
            type="button"
            onClick={onClose}
            className="px-6 h-12 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors focus:ring-2 focus:ring-gray-200"
            disabled={loading}
          >
            Hủy
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="px-8 h-12 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95 focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-[#1e1e1e] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || (nameValidation ? !nameValidation.valid : false)}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Đang lưu...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-xl">save</span>
                {isEditMode ? 'Cập nhật bàn' : 'Lưu bàn'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Custom CSS for animation */}
      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #e5e7eb;
          border-radius: 20px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #374151;
        }
      `}</style>
    </div>
  );
}
