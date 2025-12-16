import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import type { Table } from '@/types/table.types';

interface QrCodeModalProps {
  table: Table;
  onClose: () => void;
  onDownload: (table: Table, format: 'png' | 'pdf') => void;
}

export default function QrCodeModal({ table, onClose, onDownload }: QrCodeModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateQrPreview();
  }, [table]);

  const generateQrPreview = async () => {
    if (!table.qrToken) {
      setLoading(false);
      return;
    }

    try {
      // Generate QR code preview from token
      const menuUrl = `${window.location.origin}/menu?token=${table.qrToken}`;
      const dataUrl = await QRCode.toDataURL(menuUrl, {
        errorCorrectionLevel: 'H',
        width: 512,
        margin: 2,
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      console.error('Error generating QR preview:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToken = () => {
    const menuUrl = `${window.location.origin}/menu?token=${table.qrToken}`;
    navigator.clipboard.writeText(menuUrl);
    alert('Đã sao chép link mã QR!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#1a1613] rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#f5f2f0] dark:border-[#332d29]">
          <div>
            <h2 className="text-2xl font-bold text-text-main dark:text-white">Mã QR - {table.tableNumber}</h2>
            <p className="text-sm text-text-secondary mt-1">
              {table.capacity} ghế • {table.location || 'Không có khu vực'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="size-10 flex items-center justify-center rounded-lg hover:bg-[#f5f2f0] dark:hover:bg-[#2c2520] transition-colors"
          >
            <span className="material-symbols-outlined text-text-secondary">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
              <p className="text-text-secondary">Đang tạo mã QR...</p>
            </div>
          ) : !table.qrToken ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="size-20 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-5xl text-orange-600 dark:text-orange-400">
                  no_photography
                </span>
              </div>
              <h3 className="text-lg font-bold text-text-main dark:text-white mb-2">Chưa có mã QR</h3>
              <p className="text-sm text-text-secondary">Bàn này chưa được tạo mã QR. Vui lòng tạo mã QR trước.</p>
            </div>
          ) : (
            <>
              {/* QR Code Display */}
              <div className="bg-gradient-to-br from-primary/5 to-orange-100 dark:from-primary/10 dark:to-orange-900/20 rounded-2xl p-8 mb-6">
                <div className="bg-white rounded-xl p-6 shadow-lg mx-auto max-w-sm">
                  <div className="text-center mb-4">
                    <h3 className="text-2xl font-bold text-text-main mb-1">Smart Restaurant</h3>
                    <p className="text-primary font-bold text-lg">Bàn {table.tableNumber}</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border-4 border-gray-100">
                    <img src={qrDataUrl} alt={`QR Code for ${table.tableNumber}`} className="w-full h-auto" />
                  </div>
                  <div className="text-center mt-4">
                    <p className="text-sm font-medium text-text-secondary">Quét để xem thực đơn</p>
                    <p className="text-xs text-text-secondary mt-1">và đặt món trực tuyến</p>
                  </div>
                </div>
              </div>

              {/* QR Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">Thông tin mã QR</p>
                    <p className="text-xs text-blue-600 dark:text-blue-300">
                      Được tạo vào: {new Date(table.qrTokenCreatedAt!).toLocaleString('vi-VN')}
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                      Mã QR này sẽ dẫn khách hàng đến trang menu và tự động chọn bàn {table.tableNumber}
                    </p>
                  </div>
                </div>
              </div>

              {/* Copy Link */}
              <button
                onClick={handleCopyToken}
                className="w-full h-11 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white font-medium hover:bg-[#e6e2de] dark:hover:bg-[#362e29] transition-colors flex items-center justify-center gap-2 mb-4"
              >
                <span className="material-symbols-outlined text-[20px]">content_copy</span>
                Sao chép link mã QR
              </button>

              {/* Download Options */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-text-main dark:text-white">Tải xuống mã QR:</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onDownload(table, 'png')}
                    className="h-11 rounded-xl bg-primary text-white font-bold hover:bg-[#e0650f] transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[20px]">image</span>
                    PNG
                  </button>
                  <button
                    onClick={() => onDownload(table, 'pdf')}
                    className="h-11 rounded-xl bg-primary text-white font-bold hover:bg-[#e0650f] transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                    PDF
                  </button>
                </div>
                <p className="text-xs text-text-secondary text-center">
                  Tải xuống để in và đặt tại bàn
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#f5f2f0] dark:border-[#332d29]">
          <button
            onClick={onClose}
            className="w-full h-11 rounded-xl bg-[#f5f2f0] dark:bg-[#2c2520] text-text-main dark:text-white font-medium hover:bg-[#e6e2de] dark:hover:bg-[#362e29] transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
