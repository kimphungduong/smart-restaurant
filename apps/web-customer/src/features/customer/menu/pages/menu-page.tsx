import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTableSession } from '@/providers/table-session-context';

interface TableInfo {
  id: string;
  tableNumber: string;
  capacity: number;
  location?: string;
  description?: string;
  status: string;
}

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const { verifyAndSetTableSession } = useTableSession();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tableInfo, setTableInfo] = useState<TableInfo | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Mã QR không hợp lệ. Vui lòng quét lại mã QR từ bàn của bạn.');
      setLoading(false);
      return;
    }

    verifyQrToken();
  }, [token]);

  const verifyQrToken = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use TableSessionContext to verify and save session
      const success = await verifyAndSetTableSession(token!);
      
      if (!success) {
        throw new Error('Không thể xác thực mã QR');
      }

      // Call backend API to get additional table info if needed
      const response = await fetch(`http://localhost:3008/api/menu?token=${token}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Không thể xác thực mã QR');
      }

      const data = await response.json();
      setTableInfo(data.table);
    } catch (err: any) {
      console.error('Error verifying QR token:', err);
      setError(err.message || 'Mã QR không hợp lệ hoặc đã hết hạn. Vui lòng liên hệ nhân viên để được hỗ trợ.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-text-main dark:text-white text-lg font-medium">Đang xác thực mã QR...</p>
          <p className="text-text-secondary text-sm mt-2">Vui lòng đợi trong giây lát</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-xl p-8 text-center">
          <div className="size-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-5xl text-red-600 dark:text-red-400">error</span>
          </div>
          <h2 className="text-2xl font-bold text-text-main dark:text-white mb-3">Không thể truy cập</h2>
          <p className="text-text-secondary dark:text-gray-400 mb-6 leading-relaxed">{error}</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full h-12 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-colors"
            >
              Thử lại
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full h-12 rounded-xl border border-gray-200 dark:border-gray-600 text-text-main dark:text-white font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Về trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Header */}
      <header className="bg-white dark:bg-[#1e1e1e] border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-2xl">restaurant_menu</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-text-main dark:text-white">Smart Restaurant</h1>
                <p className="text-xs text-text-secondary">Thực đơn điện tử</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-primary">Bàn {tableInfo?.tableNumber}</p>
              <p className="text-xs text-text-secondary">{tableInfo?.location || 'Khu vực chính'}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Table Info Card */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-gradient-to-br from-primary/10 to-orange-100 dark:from-primary/20 dark:to-orange-900/20 rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="size-16 bg-white dark:bg-[#1e1e1e] rounded-xl flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-primary text-4xl">table_restaurant</span>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-text-main dark:text-white mb-1">
                Chào mừng đến bàn {tableInfo?.tableNumber}!
              </h2>
              <p className="text-text-secondary dark:text-gray-300 mb-3">
                {tableInfo?.description || 'Chúc bạn có bữa ăn ngon miệng'}
              </p>
              <div className="flex gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-gray-500">group</span>
                  <span className="text-text-main dark:text-white font-medium">Sức chứa: {tableInfo?.capacity} người</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-gray-500">location_on</span>
                  <span className="text-text-main dark:text-white font-medium">{tableInfo?.location}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Content Placeholder */}
        <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-8">
          <div className="text-center py-12">
            <div className="size-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-6xl text-gray-400">restaurant</span>
            </div>
            <h3 className="text-2xl font-bold text-text-main dark:text-white mb-3">Thực đơn đang được cập nhật</h3>
            <p className="text-text-secondary dark:text-gray-400 mb-8 max-w-md mx-auto">
              Chức năng hiển thị thực đơn và đặt món sẽ được triển khai trong phiên bản tiếp theo.
            </p>
            <div className="flex gap-3 justify-center">
              <button className="px-6 h-12 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/30 hover:bg-primary/90 transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined">call</span>
                Gọi nhân viên
              </button>
              <button className="px-6 h-12 rounded-xl border border-gray-200 dark:border-gray-600 text-text-main dark:text-white font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Xem lịch sử đặt món
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <button className="bg-white dark:bg-[#1e1e1e] rounded-xl p-6 border border-gray-100 dark:border-gray-800 hover:border-primary hover:shadow-md transition-all text-left">
            <span className="material-symbols-outlined text-primary text-3xl mb-3 block">menu_book</span>
            <p className="font-bold text-text-main dark:text-white mb-1">Xem thực đơn</p>
            <p className="text-xs text-text-secondary">Khám phá các món ăn</p>
          </button>
          <button className="bg-white dark:bg-[#1e1e1e] rounded-xl p-6 border border-gray-100 dark:border-gray-800 hover:border-primary hover:shadow-md transition-all text-left">
            <span className="material-symbols-outlined text-primary text-3xl mb-3 block">local_offer</span>
            <p className="font-bold text-text-main dark:text-white mb-1">Khuyến mãi</p>
            <p className="text-xs text-text-secondary">Ưu đãi đặc biệt</p>
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-sm text-text-secondary dark:text-gray-400">
          © 2025 Smart Restaurant. Cảm ơn quý khách đã sử dụng dịch vụ.
        </p>
      </footer>
    </div>
  );
}
