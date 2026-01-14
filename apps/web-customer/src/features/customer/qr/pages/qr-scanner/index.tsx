import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';
import jsQR from 'jsqr';
import { toast } from 'sonner';
import { paths } from '@/features/customer';
import { useTableSession } from '@/providers/table-session-context';

export default function QrScannerPage() {
  const navigate = useNavigate();
  const { verifyAndSetTableSession } = useTableSession();
  const [isProcessing, setIsProcessing] = useState(false);
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScan = async (detectedCodes: any) => {
    if (isProcessing || !detectedCodes || detectedCodes.length === 0) return;

    const qrData = detectedCodes[0]?.rawValue;
    if (!qrData) return;

    setIsProcessing(true);

    try {
      // Extract token from QR data (assuming format: "http://localhost:5174/customer/menu?token=xxx")
      const url = new URL(qrData);
      const token = url.searchParams.get('token');

      if (!token) {
        toast.error('Mã QR không hợp lệ');
        setIsProcessing(false);
        return;
      }

      // Verify token and set table session
      const success = await verifyAndSetTableSession(token);

      if (success) {
        toast.success('Quét mã QR thành công!');
        // Navigate to menu with token in URL
        navigate(`${paths.menu}?token=${token}`);
      } else {
        toast.error('Không thể xác thực mã QR. Vui lòng thử lại.');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('QR scan error:', error);
      toast.error('Mã QR không hợp lệ');
      setIsProcessing(false);
    }
  };

  const handleError = (error: any) => {
    console.error('Scanner error:', error);
    toast.error('Không thể truy cập camera. Vui lòng thử upload ảnh QR.');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log('File selected:', file.name, file.type, file.size);
    setIsProcessing(true);

    try {
      // Create image element
      const img = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        img.onload = async () => {
          console.log('Image loaded:', img.width, 'x', img.height);
          
          // Create canvas to read image data
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            console.error('Cannot get canvas context');
            toast.error('Không thể xử lý ảnh');
            setIsProcessing(false);
            return;
          }

          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          // Decode QR code from image
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          console.log('ImageData:', imageData.width, 'x', imageData.height);
          
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          console.log('QR decode result:', code);

          if (code && code.data) {
            console.log('QR data:', code.data);
            // Successfully decoded QR code
            try {
              const url = new URL(code.data);
              const token = url.searchParams.get('token');
              
              console.log('Parsed URL:', url.href);
              console.log('Token:', token);

              if (!token) {
                toast.error('Mã QR không hợp lệ - không tìm thấy token');
                setIsProcessing(false);
                return;
              }

              // Verify token and set table session
              const success = await verifyAndSetTableSession(token);
              console.log('Verify result:', success);

              if (success) {
                toast.success('Quét mã QR thành công!');
                navigate(`${paths.menu}?token=${token}`);
              } else {
                toast.error('Không thể xác thực mã QR. Token có thể đã hết hạn.');
                setIsProcessing(false);
              }
            } catch (error) {
              console.error('QR data parse error:', error);
              console.log('Raw QR data:', code.data);
              toast.error('Mã QR không đúng định dạng: ' + code.data.substring(0, 50));
              setIsProcessing(false);
            }
          } else {
            console.error('No QR code detected in image');
            toast.error('Không phát hiện mã QR trong ảnh. Vui lòng thử ảnh rõ hơn hoặc chụp lại từ màn hình.');
            setIsProcessing(false);
          }
        };
        
        img.onerror = () => {
          console.error('Image load error');
          toast.error('Không thể load ảnh');
          setIsProcessing(false);
        };
        
        img.src = e.target?.result as string;
      };

      reader.onerror = () => {
        console.error('File read error');
        toast.error('Không thể đọc file');
        setIsProcessing(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Không thể xử lý file ảnh');
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="mx-auto max-w-md px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(paths.language)}
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="material-symbols-outlined text-gray-600 dark:text-gray-300">
                arrow_back
              </span>
            </button>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Quét mã QR</h1>
          </div>
        </div>
      </div>

      {/* Scanner */}
      <div className="mx-auto max-w-md px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 text-center border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-primary-orange/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-primary-orange">
                  qr_code_scanner
                </span>
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Quét mã QR tại bàn
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Chọn cách quét mã QR để bắt đầu đặt món
            </p>

            {/* Mode Toggle */}
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setMode('camera')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  mode === 'camera'
                    ? 'bg-primary-orange text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span className="material-symbols-outlined text-xl">photo_camera</span>
                Camera
              </button>
              <button
                onClick={() => {
                  setMode('upload');
                  fileInputRef.current?.click();
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  mode === 'upload'
                    ? 'bg-primary-orange text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span className="material-symbols-outlined text-xl">upload_file</span>
                Upload ảnh
              </button>
            </div>
          </div>

          {/* Scanner View */}
          {mode === 'camera' && (
            <div className="relative aspect-square bg-black">
            {!isProcessing && (
              <Scanner
                onScan={handleScan}
                onError={handleError}
                constraints={{
                  facingMode: 'environment', // Use back camera
                }}
                formats={['qr_code']}
              />
            )}

            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-white font-medium">Đang xác thực...</p>
                </div>
              </div>
            )}

            {/* Scanner Frame Overlay */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-8 border-4 border-white/50 rounded-2xl">
                {/* Corner decorations */}
                <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary-orange rounded-tl-2xl"></div>
                <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary-orange rounded-tr-2xl"></div>
                <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary-orange rounded-bl-2xl"></div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary-orange rounded-br-2xl"></div>
              </div>
            </div>
          </div>
          )}

          {/* Upload View */}
          {mode === 'upload' && (
            <div className="relative aspect-square bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="text-center p-8">
                <div className="w-24 h-24 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-5xl text-gray-400">
                    add_photo_alternate
                  </span>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-primary-orange text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
                >
                  Chọn ảnh QR
                </button>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                  Hỗ trợ: JPG, PNG
                </p>
              </div>

              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-center">
                    <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white font-medium">Đang xử lý...</p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="p-6 bg-gray-50 dark:bg-gray-900">
            <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
              <span className="material-symbols-outlined text-primary-orange flex-shrink-0">
                info
              </span>
              <p>
                {mode === 'camera'
                  ? 'Đảm bảo bạn đã cấp quyền truy cập camera cho trình duyệt.'
                  : 'Chụp ảnh mã QR trên bàn hoặc screenshot từ admin để upload.'}
              </p>
            </div>
          </div>
        </div>

        {/* Manual Entry Option */}
        <div className="mt-6 text-center space-y-3">
          <button
            onClick={() => navigate(paths.menu)}
            className="block w-full text-sm text-gray-600 dark:text-gray-400 hover:text-primary-orange transition-colors"
          >
            Hoặc xem thực đơn không cần mã QR →
          </button>
          
          {/* Debug: Manual token input for testing */}
          <button
            onClick={async () => {
              const token = prompt('Nhập token để test (lấy từ admin):');
              if (token) {
                setIsProcessing(true);
                const success = await verifyAndSetTableSession(token);
                if (success) {
                  toast.success('Xác thực thành công!');
                  navigate(`${paths.menu}?token=${token}`);
                } else {
                  toast.error('Token không hợp lệ hoặc đã hết hạn');
                  setIsProcessing(false);
                }
              }
            }}
            className="block w-full text-xs text-gray-500 dark:text-gray-500 hover:text-primary-orange transition-colors"
          >
            [Debug] Nhập token thủ công
          </button>
        </div>
      </div>
    </div>
  );
}
