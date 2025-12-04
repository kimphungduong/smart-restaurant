import { CheckCircle, Clock, Receipt, Utensils } from 'lucide-react';

export default function PaymentSuccess() {
  const orderDetails = {
    orderNumber: 'ORD-089',
    tableNumber: 'A12',
    paymentMethod: 'Tiền mặt',
    subtotal: 390000,
    serviceFee: 39000,
    vat: 31200,
    discount: -25000,
    total: 485000,
    estimatedMinRange: 15,
    estimatedMaxRange: 20,
    estimatedReadyTimeMin: new Date(Date.now() + 15 * 60000).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    estimatedReadyTimeMax: new Date(Date.now() + 20 * 60000).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-md mx-auto px-6 py-12">
        {/* Success Icon with Animation */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            {/* Animated rings */}
            <div className="absolute inset-0 animate-ping">
              <div className="w-28 h-28 bg-orange-400/20 rounded-full"></div>
            </div>
            <div className="absolute inset-0 animate-pulse">
              <div className="w-28 h-28 bg-orange-400/10 rounded-full"></div>
            </div>
            {/* Main icon */}
            <div className="relative w-28 h-28 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/40 animate-in zoom-in duration-500">
              <CheckCircle
                className="w-16 h-16 text-white animate-in zoom-in duration-700 delay-200"
                strokeWidth={2.5}
              />
            </div>
          </div>

          <h1 className="text-gray-900 mt-8 mb-3 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            Thanh toán thành công!
          </h1>
          <p className="text-gray-500 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400">
            Đơn hàng của bạn đã được xác nhận
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500">
          {/* Time Estimate */}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-8 text-white text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Clock className="w-5 h-5 animate-pulse" />
              <span className="text-orange-100">Thời gian chuẩn bị</span>
            </div>
            <div className="tabular-nums mb-2">
              {orderDetails.estimatedMinRange} - {orderDetails.estimatedMaxRange} phút
            </div>
            <p className="text-orange-100">
              Khoảng {orderDetails.estimatedReadyTimeMin} - {orderDetails.estimatedReadyTimeMax}
            </p>
          </div>

          {/* Order Info */}
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-gray-400 mb-1">Bàn số</p>
                <p className="text-gray-900">{orderDetails.tableNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-400 mb-1">Mã đơn</p>
                <p className="text-gray-900">{orderDetails.orderNumber}</p>
              </div>
            </div>

            {/* Total Payment */}
            <div className="flex justify-between items-center pb-6 border-b border-gray-100">
              <span className="text-gray-900">Tổng thanh toán</span>
              <span className="text-orange-600">{formatPrice(orderDetails.total)}đ</span>
            </div>

            {/* Payment Method */}
            <div className="flex items-center justify-between pt-6">
              <span className="text-gray-500">Phương thức</span>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-orange-600" />
                </div>
                <span className="text-gray-900">{orderDetails.paymentMethod}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-700">
          <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-orange-500/30">
            Gọi thêm món
          </button>

          <button className="w-full bg-white hover:bg-gray-50 text-gray-900 py-4 rounded-2xl transition-all active:scale-[0.98] border border-gray-200">
            Xem menu
          </button>
        </div>

        {/* Help Text */}
        <p className="text-center text-gray-400 mt-8 animate-in fade-in duration-700 delay-1000">
          Cần hỗ trợ? <span className="text-orange-500">0123 456 789</span>
        </p>
      </div>
    </div>
  );
}
