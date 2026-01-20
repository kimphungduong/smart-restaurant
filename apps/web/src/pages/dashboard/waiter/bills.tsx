import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Percent, Printer, Clock, Receipt } from 'lucide-react';
import { MdRestaurant } from 'react-icons/md';
import { toast } from 'sonner';
import { ApplyDiscountData, Bill, billApi, ProcessPaymentData } from '@/api/bill.api';
import { Badge } from '@/components/ui/badge';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Page } from '@/components/page';

// BillCard Component
function BillCard({
  bill,
  onDiscount,
  onPayment,
  onConfirmCash,
  onPrint,
  isLoading,
}: {
  bill: Bill;
  onDiscount: (id: string) => void;
  onPayment: (id: string) => void;
  onConfirmCash: (id: string) => void;
  onPrint: (id: string) => void;
  isLoading?: boolean;
}) {
  const isPending = bill.status === 'pending';
  const isPaid = bill.status === 'paid';
  const isCashPending = isPending && bill.paymentMethod === 'cash';

  return (
    <div className={cn(
      "flex flex-col bg-white rounded-xl border shadow-sm hover:shadow-md transition-all overflow-hidden",
      isPending && "border-orange-200",
      isPaid && "border-emerald-200"
    )}>
      {/* Header */}
      <div className={cn(
        'flex items-center justify-between p-4 border-b',
        isPending && 'bg-orange-50 border-orange-200',
        isPaid && 'bg-emerald-50 border-emerald-200'
      )}>
        <div className="flex items-center gap-2">
          <MdRestaurant className="w-4 h-4 text-purple-500" />
          <h3 className="text-base font-bold text-gray-900">
            Bàn {bill.order?.table?.tableNumber || (bill.tableId ? bill.tableId.slice(0, 8) : 'Online')}
          </h3>
        </div>
        <Badge className={cn(
          'text-xs',
          isPaid ? 'bg-emerald-500' : 'bg-orange-500'
        )}>
          {isPaid ? 'Đã thanh toán' : 'Chờ xác nhận'}
        </Badge>
      </div>

      {/* Body */}
      <div className="flex-1 p-4 space-y-3">
        {/* Bill ID */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Mã HĐ</span>
          <span className="font-mono font-medium">#{bill.id.slice(0, 8)}</span>
        </div>

        {/* Payment Method */}
        {bill.paymentMethod && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Phương thức</span>
            <span className="font-medium">
              {bill.paymentMethod === 'cash' && 'Tiền mặt'}
              {bill.paymentMethod === 'card' && 'Thẻ ngân hàng'}
              {bill.paymentMethod === 'transfer' && 'Chuyển khoản'}
              {bill.paymentMethod === 'e-wallet' && 'Ví điện tử'}
            </span>
          </div>
        )}

        {/* Total */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-500">Tổng tiền</span>
          <span className="font-bold text-orange-600">
            {Number(bill.total).toLocaleString()}đ
          </span>
        </div>

        {/* Time */}
        <div className="flex items-center gap-1 text-sm text-gray-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{new Date(bill.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 pt-0 space-y-2 bg-gray-50 border-t">
        {isPending && (
          <>
            {isCashPending ? (
              <Button
                onClick={() => onConfirmCash(bill.id)}
                disabled={isLoading}
                className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 font-bold"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Xác nhận thanh toán
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => onDiscount(bill.id)}
                  disabled={isLoading}
                  className="h-10"
                >
                  <Percent className="w-4 h-4 mr-1" />
                  Giảm giá
                </Button>
                <Button
                  onClick={() => onPayment(bill.id)}
                  disabled={isLoading}
                  className="h-10 bg-purple-600 hover:bg-purple-700 font-bold"
                >
                  Thanh toán
                </Button>
              </div>
            )}
          </>
        )}
        <Button
          variant="secondary"
          onClick={() => onPrint(bill.id)}
          className="w-full h-9"
        >
          <Printer className="w-4 h-4 mr-2" />
          In hóa đơn
        </Button>
      </div>
    </div>
  );
}

export default function BillsPage() {
  const queryClient = useQueryClient();
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [discountReason, setDiscountReason] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer' | 'e-wallet'>('cash');

  const { data: allBills = [], isLoading } = useQuery({
    queryKey: ['all-bills'],
    queryFn: billApi.getAllBills,
    refetchInterval: 5000,
  });

  const applyDiscountMutation = useMutation({
    mutationFn: ({ billId, data }: { billId: string; data: ApplyDiscountData }) =>
      billApi.applyDiscount(billId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-bills'] });
      toast.success('✅ Áp dụng giảm giá thành công');
      setDiscountDialogOpen(false);
      setDiscountValue('');
      setDiscountReason('');
    },
    onError: () => {
      toast.error('❌ Không thể áp dụng giảm giá');
    },
  });

  const processPaymentMutation = useMutation({
    mutationFn: ({ billId, data }: { billId: string; data: ProcessPaymentData }) =>
      billApi.processPayment(billId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['all-bills'] });
      if (variables.data.paymentMethod === 'cash') {
        toast.success('✅ Đã ghi nhận thanh toán tiền mặt (Chờ xác nhận)');
      } else {
        toast.success('✅ Thanh toán thành công');
      }
      setPaymentDialogOpen(false);
    },
    onError: () => {
      toast.error('❌ Không thể xử lý thanh toán');
    },
  });

  const confirmPaymentMutation = useMutation({
    mutationFn: (billId: string) => billApi.confirmPayment(billId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-bills'] });
      toast.success('✅ Đã xác nhận thanh toán tiền mặt');
    },
    onError: () => {
      toast.error('❌ Lỗi xác nhận thanh toán');
    }
  });

  const handleApplyDiscount = (billId: string) => {
    setSelectedBillId(billId);
    setDiscountDialogOpen(true);
  };

  const confirmApplyDiscount = () => {
    const data: ApplyDiscountData = {
      reason: discountReason,
    };

    if (discountType === 'percentage') {
      data.discountPercentage = Number(discountValue);
    } else {
      data.discountAmount = Number(discountValue);
    }

    applyDiscountMutation.mutate({ billId: selectedBillId, data });
  };

  const handleProcessPayment = (billId: string) => {
    setSelectedBillId(billId);
    setPaymentDialogOpen(true);
  };

  const confirmProcessPayment = () => {
    processPaymentMutation.mutate({
      billId: selectedBillId,
      data: { paymentMethod },
    });
  };

  const handleConfirmCashPayment = (billId: string) => {
    if (window.confirm('Xác nhận đã nhận đủ tiền mặt?')) {
      confirmPaymentMutation.mutate(billId);
    }
  };

  const handlePrintBill = (billId: string) => {
    const bill = allBills.find((b) => b.id === billId);
    if (!bill) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const items = bill.order?.items || [];
    const itemsHtml = items.map((item: any) => `
      <div class="item-row">
        <span class="item-name">${item.quantity}x ${item.menuItem?.name || 'Món ăn'}</span>
        <span class="item-price">${Number(item.price * item.quantity).toLocaleString()}₫</span>
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Hóa đơn #${bill.id.slice(0, 8)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 400px; margin: 0 auto; font-size: 14px; }
            h1 { text-align: center; font-size: 20px; margin-bottom: 5px; }
            .subtitle { text-align: center; color: #666; margin-bottom: 20px; font-size: 12px; }
            .info { margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px dashed #999; }
            .row { display: flex; justify-content: space-between; margin: 5px 0; }
            .items-section { margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px dashed #999; }
            .items-title { font-weight: bold; margin-bottom: 10px; }
            .item-row { display: flex; justify-content: space-between; margin: 4px 0; font-size: 13px; }
            .item-name { flex: 1; }
            .item-price { text-align: right; min-width: 80px; }
            .summary { margin-bottom: 10px; }
            .total { font-size: 16px; font-weight: bold; margin-top: 10px; padding-top: 10px; border-top: 2px solid #000; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 11px; }
          </style>
        </head>
        <body>
          <h1>HÓA ĐƠN THANH TOÁN</h1>
          <div class="subtitle">Smart Restaurant</div>
          <div class="info">
            <div class="row"><span>Mã HĐ:</span><span>#${bill.id.slice(0, 8)}</span></div>
            <div class="row"><span>Bàn:</span><span>${bill.order?.table?.tableNumber || (bill.tableId ? bill.tableId.slice(0, 8) : 'Online')}</span></div>
            <div class="row"><span>Ngày:</span><span>${new Date(bill.createdAt).toLocaleString('vi-VN')}</span></div>
          </div>
          <div class="items-section">
            <div class="items-title">Chi tiết món ăn:</div>
            ${itemsHtml || '<div style="color: #999;">Không có dữ liệu</div>'}
          </div>
          <div class="summary">
            <div class="row"><span>Tạm tính:</span><span>${Number(bill.subtotal).toLocaleString()}₫</span></div>
            <div class="row"><span>Thuế VAT (10%):</span><span>${Number(bill.tax).toLocaleString()}₫</span></div>
            ${bill.discount > 0 ? `<div class="row"><span>Giảm giá:</span><span>-${Number(bill.discount).toLocaleString()}₫</span></div>` : ''}
          </div>
          <div class="total">
            <div class="row"><span>TỔNG CỘNG:</span><span>${Number(bill.total).toLocaleString()}₫</span></div>
          </div>
          <div class="footer">
            <p>Cảm ơn quý khách!</p>
            <p>Hẹn gặp lại!</p>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  // Filter only pending bills
  const pendingBills = allBills.filter(bill => bill.status === 'pending');

  const isMutating = applyDiscountMutation.isPending || processPaymentMutation.isPending || confirmPaymentMutation.isPending;

  return (
    <Page title="Quản lý hóa đơn">
      {/* Content */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
          </div>
        ) : pendingBills.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
            <Receipt className="w-16 h-16 text-gray-400 mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">
              Không có hóa đơn chờ xác nhận
            </p>
            <p className="text-sm text-gray-500">
              Hóa đơn mới sẽ hiển thị tại đây
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {pendingBills.map((bill) => (
              <BillCard
                key={bill.id}
                bill={bill}
                onDiscount={handleApplyDiscount}
                onPayment={handleProcessPayment}
                onConfirmCash={handleConfirmCashPayment}
                onPrint={handlePrintBill}
                isLoading={isMutating}
              />
            ))}
          </div>
        )}
      </div>

      {/* Discount Dialog */}
      <Dialog open={discountDialogOpen} onOpenChange={setDiscountDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Áp dụng giảm giá</DialogTitle>
            <DialogDescription>Chọn loại giảm giá và nhập giá trị</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <RadioGroup value={discountType} onValueChange={(v: any) => setDiscountType(v)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="percentage" id="percentage" />
                <Label htmlFor="percentage">Giảm theo phần trăm (%)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fixed" id="fixed" />
                <Label htmlFor="fixed">Giảm theo số tiền (₫)</Label>
              </div>
            </RadioGroup>
            <div>
              <Label>Giá trị giảm giá</Label>
              <Input
                type="number"
                placeholder={discountType === 'percentage' ? 'VD: 10' : 'VD: 50000'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
              />
            </div>
            <div>
              <Label>Lý do (tùy chọn)</Label>
              <Textarea
                placeholder="VD: Khách hàng thân thiết"
                value={discountReason}
                onChange={(e) => setDiscountReason(e.target.value)}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscountDialogOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={confirmApplyDiscount}
              disabled={!discountValue || applyDiscountMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Áp dụng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Xử lý thanh toán</DialogTitle>
            <DialogDescription>Chọn phương thức thanh toán</DialogDescription>
          </DialogHeader>
          <RadioGroup value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="cash" id="cash" />
              <Label htmlFor="cash" className="flex-1 cursor-pointer">
                Tiền mặt
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="card" id="card" />
              <Label htmlFor="card" className="flex-1 cursor-pointer">
                Thẻ ngân hàng
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="transfer" id="transfer" />
              <Label htmlFor="transfer" className="flex-1 cursor-pointer">
                Chuyển khoản
              </Label>
            </div>
          </RadioGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={confirmProcessPayment}
              disabled={processPaymentMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Xác nhận thanh toán
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
