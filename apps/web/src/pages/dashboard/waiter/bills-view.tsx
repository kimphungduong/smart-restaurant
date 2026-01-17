import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, DollarSign, Percent, Printer, Receipt, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { ApplyDiscountData, Bill, billApi } from '@/api/bill.api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BillsView() {
  const queryClient = useQueryClient();
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'amount' | 'percentage'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [discountReason, setDiscountReason] = useState('');

  const { data: allBills = [], isLoading } = useQuery({
    queryKey: ['bills'],
    queryFn: billApi.getAllBills,
    refetchInterval: 5000,
  });

  const pendingBills = allBills.filter((bill) => bill.status === 'pending');
  const paidBills = allBills.filter((bill) => bill.status === 'paid');

  const applyDiscountMutation = useMutation({
    mutationFn: ({ billId, data }: { billId: string; data: ApplyDiscountData }) =>
      billApi.applyDiscount(billId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      toast.success('✅ Đã áp dụng giảm giá');
      setDiscountDialogOpen(false);
      setDiscountValue('');
      setDiscountReason('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Không thể áp dụng giảm giá');
    },
  });

  const processPaymentMutation = useMutation({
    mutationFn: ({ billId, method }: { billId: string; method: 'cash' | 'card' | 'e-wallet' }) =>
      billApi.processPayment(billId, { paymentMethod: method }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      toast.success('✅ Thanh toán thành công!');
      setPaymentDialogOpen(false);
      setSelectedBill(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Không thể xử lý thanh toán');
    },
  });

  const handleApplyDiscount = (bill: Bill) => {
    setSelectedBill(bill);
    setDiscountDialogOpen(true);
  };

  const confirmApplyDiscount = () => {
    if (!selectedBill || !discountValue) {
      toast.error('Vui lòng nhập giá trị giảm giá');
      return;
    }

    const value = parseFloat(discountValue);
    if (isNaN(value) || value <= 0) {
      toast.error('Giá trị giảm giá không hợp lệ');
      return;
    }

    const discountData: ApplyDiscountData = {
      ...(discountType === 'amount' ? { discountAmount: value } : { discountPercentage: value }),
      reason: discountReason || undefined,
    };

    applyDiscountMutation.mutate({ billId: selectedBill.id, data: discountData });
  };

  const handleProcessPayment = (bill: Bill) => {
    setSelectedBill(bill);
    setPaymentDialogOpen(true);
  };

  const confirmPayment = (method: 'cash' | 'card' | 'e-wallet') => {
    if (!selectedBill) return;
    processPaymentMutation.mutate({ billId: selectedBill.id, method });
  };

  const handlePrintBill = (bill: Bill) => {
    // Generate print-friendly view
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Không thể mở cửa sổ in');
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Hóa đơn #${bill.id.slice(0, 8)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 400px; margin: 0 auto; }
            h1 { text-align: center; font-size: 24px; margin-bottom: 20px; }
            .info { margin-bottom: 20px; }
            .info p { margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
            .total { font-size: 18px; font-weight: bold; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <h1>🍽️ Smart Restaurant</h1>
          <div class="info">
            <p><strong>Hóa đơn:</strong> #${bill.id.slice(0, 8)}</p>
            <p><strong>Bàn:</strong> ${bill.tableId || 'Online'}</p>
            <p><strong>Ngày:</strong> ${new Date(bill.createdAt).toLocaleString('vi-VN')}</p>
            <p><strong>Trạng thái:</strong> ${bill.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Món ăn</th>
                <th>SL</th>
                <th>Giá</th>
              </tr>
            </thead>
            <tbody>
              ${
                bill.order?.items
                  ?.map(
                    (item: any) => `
                <tr>
                  <td>${item.menuItem?.name || 'Món ăn'}</td>
                  <td>${item.quantity}</td>
                  <td>${(Number(item.price) * item.quantity).toLocaleString()}₫</td>
                </tr>
              `
                  )
                  .join('') || ''
              }
            </tbody>
          </table>

          <table>
            <tr>
              <td>Tạm tính:</td>
              <td style="text-align: right;">${Number(bill.subtotal).toLocaleString()}₫</td>
            </tr>
            <tr>
              <td>Thuế (10%):</td>
              <td style="text-align: right;">${Number(bill.tax).toLocaleString()}₫</td>
            </tr>
            ${
              bill.discount > 0
                ? `
            <tr>
              <td>Giảm giá${bill.discountPercentage > 0 ? ` (${bill.discountPercentage}%)` : ''}:</td>
              <td style="text-align: right; color: red;">-${Number(bill.discount).toLocaleString()}₫</td>
            </tr>
            `
                : ''
            }
            <tr class="total">
              <td>Tổng cộng:</td>
              <td style="text-align: right;">${Number(bill.total).toLocaleString()}₫</td>
            </tr>
          </table>

          ${bill.paymentMethod ? `<p><strong>Phương thức:</strong> ${bill.paymentMethod === 'cash' ? 'Tiền mặt' : bill.paymentMethod === 'card' ? 'Thẻ' : 'Ví điện tử'}</p>` : ''}

          <div class="footer">
            <p>Cảm ơn quý khách!</p>
            <p>Hẹn gặp lại!</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
    toast.success('📄 Đang in hóa đơn...');
  };

  const BillCard = ({ bill }: { bill: Bill }) => {
    const isPending = bill.status === 'pending';

    return (
      <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-100 overflow-hidden">
        <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-white/95 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <Receipt className="w-7 h-7 text-blue-600" />
              </div>
              <div>
                <h3 className="font-black text-white text-xl">#{bill.id.slice(0, 8)}</h3>
                <p className="text-white/90 text-sm font-medium">Bàn {bill.tableId || 'Online'}</p>
              </div>
            </div>
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
                isPending ? 'bg-yellow-400 text-yellow-900' : 'bg-green-400 text-green-900'
              }`}
            >
              {isPending ? '⏳ Chờ thanh toán' : '✅ Đã thanh toán'}
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tạm tính:</span>
              <span className="font-semibold">{Number(bill.subtotal).toLocaleString()}₫</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Thuế (10%):</span>
              <span className="font-semibold">{Number(bill.tax).toLocaleString()}₫</span>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Giảm giá{bill.discountPercentage > 0 && ` (${bill.discountPercentage}%)`}:
                </span>
                <span className="font-semibold text-red-600">
                  -{Number(bill.discount).toLocaleString()}₫
                </span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between">
              <span className="font-bold text-lg">Tổng cộng:</span>
              <span className="font-bold text-lg text-blue-600">
                {Number(bill.total).toLocaleString()}₫
              </span>
            </div>
          </div>

          {bill.paymentMethod && (
            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              <p className="text-sm text-green-800">
                <span className="font-semibold">💳 </span>
                {bill.paymentMethod === 'cash'
                  ? 'Tiền mặt'
                  : bill.paymentMethod === 'card'
                    ? 'Thẻ ngân hàng'
                    : 'Ví điện tử'}
              </p>
            </div>
          )}
        </div>

        <div className="px-4 pb-4 space-y-2">
          <Button
            onClick={() => handlePrintBill(bill)}
            variant="outline"
            className="w-full h-11 font-semibold"
          >
            <Printer className="w-4 h-4 mr-2" />
            In hóa đơn
          </Button>

          {isPending && (
            <>
              <Button
                onClick={() => handleApplyDiscount(bill)}
                variant="outline"
                className="w-full h-11 font-semibold"
                disabled={applyDiscountMutation.isPending}
              >
                <Percent className="w-4 h-4 mr-2" />
                Giảm giá
              </Button>

              <Button
                onClick={() => handleProcessPayment(bill)}
                className="w-full h-11 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-bold shadow-lg text-white"
                disabled={processPaymentMutation.isPending}
              >
                <DollarSign className="w-5 h-5 mr-2" />
                Thanh toán
              </Button>
            </>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <>
      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="pending">
            Chờ thanh toán
            {pendingBills.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {pendingBills.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="paid">Đã thanh toán ({paidBills.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingBills.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-4xl">💰</span>
              </div>
              <p className="text-lg font-semibold text-gray-900 mb-1">
                Không có hóa đơn chờ thanh toán
              </p>
            </div>
          ) : (
            pendingBills.map((bill) => <BillCard key={bill.id} bill={bill} />)
          )}
        </TabsContent>

        <TabsContent value="paid" className="space-y-4">
          {paidBills.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-4xl">📋</span>
              </div>
              <p className="text-lg font-semibold text-gray-900 mb-1">Chưa có hóa đơn nào</p>
            </div>
          ) : (
            paidBills.map((bill) => <BillCard key={bill.id} bill={bill} />)
          )}
        </TabsContent>
      </Tabs>

      {/* Discount Dialog */}
      <Dialog open={discountDialogOpen} onOpenChange={setDiscountDialogOpen}>
        <DialogContent className="mx-4 rounded-xl">
          <DialogHeader>
            <DialogTitle>Áp dụng giảm giá</DialogTitle>
            <DialogDescription>Chọn loại giảm giá và nhập giá trị</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex gap-2">
              <Button
                variant={discountType === 'percentage' ? 'default' : 'outline'}
                onClick={() => setDiscountType('percentage')}
                className="flex-1"
              >
                Phần trăm
              </Button>
              <Button
                variant={discountType === 'amount' ? 'default' : 'outline'}
                onClick={() => setDiscountType('amount')}
                className="flex-1"
              >
                Số tiền
              </Button>
            </div>
            <div>
              <Label>
                {discountType === 'percentage' ? 'Phần trăm giảm (%)' : 'Số tiền giảm (₫)'}
              </Label>
              <Input
                type="number"
                placeholder={discountType === 'percentage' ? '0-100' : '0'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                min="0"
                max={discountType === 'percentage' ? '100' : undefined}
              />
            </div>
            <div>
              <Label>Lý do (không bắt buộc)</Label>
              <Input
                placeholder="VD: Khách VIP, khuyến mãi..."
                value={discountReason}
                onChange={(e) => setDiscountReason(e.target.value)}
              />
            </div>
            {selectedBill && discountValue && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm font-semibold text-blue-900">Số tiền sau giảm:</p>
                <p className="text-2xl font-bold text-blue-600">
                  {(
                    Number(selectedBill.total) -
                    (discountType === 'percentage'
                      ? (Number(selectedBill.subtotal) * parseFloat(discountValue)) / 100
                      : parseFloat(discountValue))
                  ).toLocaleString()}
                  ₫
                </p>
              </div>
            )}
          </div>
          <DialogFooter className="flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDiscountDialogOpen(false);
                setDiscountValue('');
                setDiscountReason('');
              }}
              disabled={applyDiscountMutation.isPending}
              className="flex-1"
            >
              Hủy
            </Button>
            <Button
              onClick={confirmApplyDiscount}
              disabled={applyDiscountMutation.isPending || !discountValue}
              className="flex-1 bg-purple-600 hover:bg-purple-700"
            >
              Áp dụng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="mx-4 rounded-xl">
          <DialogHeader>
            <DialogTitle>Chọn phương thức thanh toán</DialogTitle>
            <DialogDescription>
              Tổng tiền: {selectedBill && Number(selectedBill.total).toLocaleString()}₫
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <Button
              onClick={() => confirmPayment('cash')}
              disabled={processPaymentMutation.isPending}
              className="w-full h-16 text-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              <DollarSign className="w-6 h-6 mr-2" />
              Tiền mặt
            </Button>
            <Button
              onClick={() => confirmPayment('card')}
              disabled={processPaymentMutation.isPending}
              className="w-full h-16 text-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            >
              <CreditCard className="w-6 h-6 mr-2" />
              Thẻ ngân hàng
            </Button>
            <Button
              onClick={() => confirmPayment('e-wallet')}
              disabled={processPaymentMutation.isPending}
              className="w-full h-16 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Wallet className="w-6 h-6 mr-2" />
              Ví điện tử
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default BillsView;
