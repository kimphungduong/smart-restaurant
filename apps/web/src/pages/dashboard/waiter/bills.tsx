import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CreditCard, Percent, Printer, Receipt } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ApplyDiscountData, billApi, ProcessPaymentData } from '@/api/bill.api';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { paths } from '@/routes/paths';

export default function BillsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [discountReason, setDiscountReason] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'e-wallet'>('cash');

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-bills'] });
      toast.success('✅ Thanh toán thành công');
      setPaymentDialogOpen(false);
    },
    onError: () => {
      toast.error('❌ Không thể xử lý thanh toán');
    },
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

  const handlePrintBill = (billId: string) => {
    const bill = allBills.find((b) => b.id === billId);
    if (!bill) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Hóa đơn #${bill.id.slice(0, 8)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 400px; margin: 0 auto; }
            h1 { text-align: center; font-size: 24px; margin-bottom: 5px; }
            .subtitle { text-align: center; color: #666; margin-bottom: 20px; }
            .info { margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px dashed #999; }
            .row { display: flex; justify-content: space-between; margin: 5px 0; }
            .total { font-size: 18px; font-weight: bold; margin-top: 10px; padding-top: 10px; border-top: 2px solid #000; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>HÓA ĐƠN THANH TOÁN</h1>
          <div class="subtitle">Smart Restaurant</div>
          <div class="info">
            <div class="row"><span>Mã HĐ:</span><span>#${bill.id.slice(0, 8)}</span></div>
            <div class="row"><span>Bàn:</span><span>${bill.tableId || 'Online'}</span></div>
            <div class="row"><span>Ngày:</span><span>${new Date(bill.createdAt).toLocaleString('vi-VN')}</span></div>
          </div>
          <div class="info">
            <div class="row"><span>Tạm tính:</span><span>${Number(bill.subtotal).toLocaleString()}₫</span></div>
            <div class="row"><span>Thuế VAT:</span><span>${Number(bill.tax).toLocaleString()}₫</span></div>
            ${bill.discount > 0 ? `<div class="row"><span>Giảm giá:</span><span>-${Number(bill.discount).toLocaleString()}₫</span></div>` : ''}
          </div>
          <div class="total">
            <div class="row"><span>Tổng cộng:</span><span>${Number(bill.total).toLocaleString()}₫</span></div>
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

  const pendingBills = allBills.filter((b) => b.status === 'pending');
  const paidBills = allBills.filter((b) => b.status === 'paid');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(paths.staff.waiter)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Quản lý hóa đơn</h1>
              <p className="text-sm text-gray-600 mt-0.5">Xử lý thanh toán và in hóa đơn</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Chờ thanh toán ({pendingBills.length})
            </TabsTrigger>
            <TabsTrigger value="paid" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Đã thanh toán ({paidBills.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
              </div>
            ) : pendingBills.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
                <Receipt className="w-16 h-16 text-gray-400 mb-4" />
                <p className="text-lg font-semibold text-gray-900 mb-2">
                  Không có hóa đơn chờ thanh toán
                </p>
                <p className="text-sm text-gray-500">Hóa đơn mới sẽ hiển thị tại đây</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="bg-white rounded-2xl border border-gray-200 hover:shadow-xl transition-all overflow-hidden"
                  >
                    {/* Bill Header */}
                    <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 text-white relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                      <div className="relative">
                        <div className="flex items-center justify-between mb-3">
                          <div className="inline-flex p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                            <Receipt className="w-5 h-5" />
                          </div>
                          <Badge className="bg-amber-500 hover:bg-amber-500 text-white">
                            Chờ thanh toán
                          </Badge>
                        </div>
                        <h3 className="text-xl font-bold mb-1">#{bill.id.slice(0, 8)}</h3>
                        <p className="text-white/90 text-sm">Bàn {bill.tableId || 'Online'}</p>
                      </div>
                    </div>

                    {/* Bill Details */}
                    <div className="p-6 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Tạm tính</span>
                        <span className="font-semibold text-gray-900">
                          {Number(bill.subtotal).toLocaleString()}₫
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Thuế VAT</span>
                        <span className="font-semibold text-gray-900">
                          {Number(bill.tax).toLocaleString()}₫
                        </span>
                      </div>
                      {bill.discount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Giảm giá</span>
                          <span className="font-semibold text-emerald-600">
                            -{Number(bill.discount).toLocaleString()}₫
                          </span>
                        </div>
                      )}
                      <div className="pt-3 border-t flex justify-between">
                        <span className="font-semibold text-gray-900">Tổng cộng</span>
                        <span className="text-2xl font-bold text-emerald-600">
                          {Number(bill.total).toLocaleString()}₫
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="px-6 pb-6 space-y-2">
                      <Button
                        onClick={() => handleApplyDiscount(bill.id)}
                        variant="outline"
                        className="w-full"
                      >
                        <Percent className="w-4 h-4 mr-2" />
                        Áp dụng giảm giá
                      </Button>
                      <Button
                        onClick={() => handleProcessPayment(bill.id)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Thanh toán
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="paid">
            {paidBills.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
                <CreditCard className="w-16 h-16 text-gray-400 mb-4" />
                <p className="text-lg font-semibold text-gray-900 mb-2">
                  Chưa có hóa đơn đã thanh toán
                </p>
                <p className="text-sm text-gray-500">Lịch sử thanh toán sẽ hiển thị tại đây</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paidBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="bg-white rounded-2xl border border-gray-200 hover:shadow-lg transition-all overflow-hidden"
                  >
                    {/* Bill Header */}
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                      <div className="relative">
                        <div className="flex items-center justify-between mb-3">
                          <div className="inline-flex p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                            <CreditCard className="w-5 h-5" />
                          </div>
                          <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white">
                            Đã thanh toán
                          </Badge>
                        </div>
                        <h3 className="text-xl font-bold mb-1">#{bill.id.slice(0, 8)}</h3>
                        <p className="text-white/90 text-sm">
                          {bill.paymentMethod === 'cash'
                            ? 'Tiền mặt'
                            : bill.paymentMethod === 'card'
                              ? 'Thẻ'
                              : 'Ví điện tử'}
                        </p>
                      </div>
                    </div>

                    {/* Bill Details */}
                    <div className="p-6 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Bàn</span>
                        <span className="font-semibold text-gray-900">
                          {bill.tableId || 'Online'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Ngày thanh toán</span>
                        <span className="font-semibold text-gray-900">
                          {new Date(bill.paidAt!).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <div className="pt-3 border-t flex justify-between">
                        <span className="font-semibold text-gray-900">Tổng tiền</span>
                        <span className="text-2xl font-bold text-blue-600">
                          {Number(bill.total).toLocaleString()}₫
                        </span>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="px-6 pb-6">
                      <Button
                        onClick={() => handlePrintBill(bill.id)}
                        variant="outline"
                        className="w-full"
                      >
                        <Printer className="w-4 h-4 mr-2" />
                        In hóa đơn
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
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
              <RadioGroupItem value="e-wallet" id="e-wallet" />
              <Label htmlFor="e-wallet" className="flex-1 cursor-pointer">
                Ví điện tử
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
    </div>
  );
}
