import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { PaymentStatus, verifyTransaction } from '@/api/transaction.api';
import { paths } from '@/features/customer';
import { useCallBackVerify } from '@/hooks';

export function PaymentResultContent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);

  const { mutate: callbackVerify, isPending } = useCallBackVerify();

  const transactionId = searchParams.get('transactionId') || searchParams.get('orderId');
  const statusParam = searchParams.get('status');

  // Polling for Payment Status
  const { data: verificationData } = useQuery({
    queryKey: ['verify-transaction', transactionId],
    queryFn: () => verifyTransaction(transactionId!),
    enabled: !!transactionId && (paymentStatus === 'PENDING' || !paymentStatus),
    refetchInterval: (query) => {
      // Stop polling if success or failed
      if (query.state.data?.status === 'SUCCESS' || query.state.data?.status === 'FAILED') {
        return false;
      }
      return 3000; // Poll every 3 seconds
    },
  });

  useEffect(() => {
    if (verificationData?.status) {
      // Only update if status changed to something definitive or we are setting initial
      if (verificationData.status !== paymentStatus) {
         setPaymentStatus(verificationData.status);
         
         if (verificationData.status === 'SUCCESS') {
           localStorage.removeItem('activeOrderId');
           toast.success('Thanh toán thành công!');
           // Optional: You might want to remove table session token if strictly required "End Session"
           // But keeping it allows customer to order again easily.
           // User request: "table session ended".
           // If we assume this means clearing active order context, we are good.
         } else if (verificationData.status === 'FAILED') {
           toast.error('Thanh toán thất bại');
         }
      }
    }
  }, [verificationData, paymentStatus]);

  useEffect(() => {
    // Initial check from URL
    if (statusParam && !paymentStatus) {
       setPaymentStatus(statusParam.toUpperCase() as PaymentStatus);
       if (statusParam.toUpperCase() === 'SUCCESS') {
          localStorage.removeItem('activeOrderId');
       }
    }
    // Momo Callback logic acts as fallback if not polling
  }, [statusParam, paymentStatus]);

  // Momo Callback Effect (Keep existing logic for now, but polling covers it too if transactionId is consistent)
  // If transactionId is present, polling is better.
  // Momo callback verify uses specific payload.
  // We can keep call back verify for safety but simplified.
  
  // NOTE: I am replacing the OLD useEffect for manual verification with the new Polling approach.
  // The old 'verifyPaymentStatus' function inside useEffect is now redundant for the transactionId case.
  // But for Momo callback params (partnerCode etc), we still need it.
  
  useEffect(() => {
     if (!transactionId && searchParams.get('partnerCode')) {
         // This is Momo callback without transactionId in URL? usually transactionId is in state or somewhere?
         // Verify logic for Momo callback.
         const callbackData = {
            partnerCode: searchParams.get('partnerCode') || '',
            orderId: searchParams.get('orderId') || '',
            requestId: searchParams.get('requestId') || '',
            amount: Number(searchParams.get('amount')) || 0,
            orderInfo: searchParams.get('orderInfo') || '',
            orderType: searchParams.get('orderType') || '',
            transId: searchParams.get('transId') || '',
            resultCode: Number(searchParams.get('resultCode')) || 0,
            message: searchParams.get('message') || '',
            payType: searchParams.get('payType') || '',
            responseTime: Number(searchParams.get('responseTime')) || 0,
            extraData: searchParams.get('extraData') || '',
            signature: searchParams.get('signature') || '',
          };

          callbackVerify(
            {
              route: { method: 'MOMO' },
              variables: callbackData,
            },
            {
              onSuccess: (result) => {
                setPaymentStatus(result.data.status);
                if (result.data.status === 'SUCCESS') {
                  localStorage.removeItem('activeOrderId');
                  toast.success('Thanh toán thành công!');
                }
              }
            }
          );
     }
  }, [searchParams, transactionId, callbackVerify]);

  if (isPending || !paymentStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
        <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <div className="relative mb-6">
            <div className="size-16 rounded-full border-[4px] border-orange-50 dark:border-gray-700/50" />
            <div className="animate-spin-slow absolute left-0 top-0 size-16 rounded-full border-[4px] border-primary-orange border-b-transparent border-r-transparent" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Đang xác minh thanh toán...
          </h2>
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            Vui lòng đợi trong giây lát
          </p>
        </div>
      </div>
    );
  }

  const isSuccess = paymentStatus === 'SUCCESS';
  const isFailed = paymentStatus === 'FAILED';
  const isCancelled = paymentStatus === 'CANCELLED';
  const isPendingStatus = paymentStatus === 'PENDING';

  return (
    <div className="min-h-screen bg-gray-50 font-display dark:bg-gray-900">
      {/* Background Elements */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-30">
        <div
          className={`absolute left-0 top-0 h-1/2 w-full bg-gradient-to-b ${isSuccess ? 'from-green-100/50' : isPendingStatus ? 'from-orange-100/50' : 'from-red-100/50'} to-transparent ${isSuccess ? 'dark:from-green-900/20' : isPendingStatus ? 'dark:from-orange-900/20' : 'dark:from-red-900/20'}`}
        />
      </div>

      {/* Card Container */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-2xl flex-col bg-white dark:bg-gray-800">
        {/* Header */}
        <header className="flex items-center justify-center border-b border-gray-200 bg-white px-6 py-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex size-8 items-center justify-center rounded-full border ${isSuccess ? 'border-green-200 bg-green-50 text-green-600 dark:border-green-800 dark:bg-green-900/30' : isPendingStatus ? 'border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-800 dark:bg-orange-900/30' : 'border-red-200 bg-red-50 text-red-600 dark:border-red-800 dark:bg-red-900/30'}`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isSuccess ? 'check_circle' : isPendingStatus ? 'hourglass_top' : 'cancel'}
              </span>
            </div>
            <h2 className="text-sm font-bold leading-tight tracking-wide uppercase text-gray-800 dark:text-gray-100">
              Smart Restaurant
            </h2>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center px-6 py-12">
          {/* Icon */}
          <div
            className={`mb-6 flex size-24 items-center justify-center rounded-full ${isSuccess ? 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400' : isPendingStatus ? 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}
          >
            <span className="material-symbols-outlined text-5xl">
              {isSuccess ? 'check_circle' : isPendingStatus ? 'hourglass_top' : isCancelled ? 'cancel' : 'error'}
            </span>
          </div>

          {/* Title */}
          <h3 className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
            {isSuccess && 'Thanh toán thành công!'}
            {isFailed && 'Thanh toán thất bại'}
            {isCancelled && 'Thanh toán đã bị hủy'}
            {isPendingStatus && 'Vui lòng thanh toán tại quầy'}
            {!isSuccess && !isFailed && !isCancelled && !isPendingStatus && 'Đang xử lý...'}
          </h3>

          {/* Description */}
          <p className="mb-8 text-center text-sm text-gray-500 dark:text-gray-400">
            {isSuccess &&
              'Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi. Đơn hàng của bạn đã được xử lý thành công.'}
            {isFailed &&
              'Rất tiếc, thanh toán của bạn không thành công. Vui lòng thử lại hoặc chọn phương thức khác.'}
            {isCancelled && 'Giao dịch thanh toán đã bị hủy bởi người dùng.'}
             {isPendingStatus && 'Bạn vui lòng đến quầy thu ngân để hoàn tất thanh toán tiền mặt. Cảm ơn bạn!'}
          </p>

          {/* Transaction Info */}
          {transactionId && (
            <div className="mb-6 w-full rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">Mã giao dịch</span>
                <span className="font-mono text-xs font-medium text-gray-900 dark:text-gray-100">
                  {transactionId.substring(0, 16)}...
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex w-full flex-col gap-3">
            {isSuccess && (
              <>
                <button
                  onClick={() => navigate(paths.account.orders)}
                  className="w-full rounded-xl bg-primary-orange px-6 py-3 font-bold text-white transition-all hover:bg-primary-orange/90"
                >
                  Xem đơn hàng của tôi
                </button>
                <button
                  onClick={() => navigate(paths.menu)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-6 py-3 font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                >
                  Trở về thực đơn
                </button>
              </>
            )}
            {(isFailed || isCancelled) && (
              <>
                <button
                  onClick={() => navigate(paths.order.paymentSelection)}
                  className="w-full rounded-xl bg-primary-orange px-6 py-3 font-bold text-white transition-all hover:bg-primary-orange/90"
                >
                  Thử lại
                </button>
                <button
                  onClick={() => navigate(paths.menu)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-6 py-3 font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                >
                  Trở về thực đơn
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
