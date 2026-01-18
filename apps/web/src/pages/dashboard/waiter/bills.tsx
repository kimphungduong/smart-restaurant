import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Percent,  Printer } from 'lucide-react';
// import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ApplyDiscountData, Bill, billApi, ProcessPaymentData } from '@/api/bill.api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/data-table';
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
import { paths } from '@/routes/paths';
import { PageHeader } from '@/components/page-header';
import { Page } from '@/components/page';

export default function BillsPage() {
  // const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [discountReason, setDiscountReason] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer' | 'e-wallet'>('cash');

  // useDataTable state manual management for simplicity
  const [activeTab, setActiveTab] = useState('pending');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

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
      // If Cash, show message waiting for confirmation (though we might auto-confirm in this UI based on requirement)
      // Actually backend logic for processPayment(CASH) returns PENDING.
      // But here if Waiter uses "Thanh toán" dialog, they probably imply confirmation.
      // Wait, the "Process Payment" dialog is for Waiter to initiate payment?
      // Or confirming Customer request?
      // Let's assume this dialog is Waiter manually processing payment.
      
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
            <div class="row"><span>Bàn:</span><span>${bill.order?.table?.tableNumber || (bill.tableId ? bill.tableId.slice(0, 8) : 'Online')}</span></div>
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

  // Filter logic
  const filteredBills = allBills.filter(bill => {
      if (activeTab === 'pending') return bill.status === 'pending';
      if (activeTab === 'paid') return bill.status === 'paid';
      return true;
  });

  // Pagination logic (Client side for now as getAllBills fetches all)
  const paginatedBills = filteredBills.slice((page - 1) * limit, page * limit);

  // Columns definition
  const columns = [
    {
      accessor: 'id',
      title: 'Mã HĐ',
      render: (bill: Bill) => <span className="font-mono font-medium">#{bill.id.slice(0, 8)}</span>
    },
    {
      accessor: 'tableId',
      title: 'Bàn',
      render: (bill: Bill) => <Badge variant="outline" className="text-base px-3 py-1 bg-white">Bàn {bill.order?.table?.tableNumber || (bill.tableId ? bill.tableId.slice(0, 8) : 'Online')}</Badge>
    },
    {
      accessor: 'total',
      title: 'Tổng tiền',
      render: (bill: Bill) => <span className="font-bold text-emerald-600 text-base">{Number(bill.total).toLocaleString()}₫</span>
    },
    {
      accessor: 'paymentMethod',
      title: 'Phương thức',
      render: (bill: Bill) => {
        if (!bill.paymentMethod) return <span className="text-gray-400">-</span>;
        const map = {
          cash: { label: 'Tiền mặt', color: 'bg-green-100 text-green-700 border-green-200' },
          card: { label: 'Thẻ', color: 'bg-blue-100 text-blue-700 border-blue-200' },
          transfer: { label: 'Chuyển khoản', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
          'e-wallet': { label: 'Ví điện tử', color: 'bg-purple-100 text-purple-700 border-purple-200' }
        };
        const style = map[bill.paymentMethod] || { label: bill.paymentMethod, color: 'bg-gray-100' };
        return <span className={`px-2 py-1 rounded-md text-sm font-medium border ${style.color}`}>{style.label}</span>
      }
    },
    {
      accessor: 'createdAt',
      title: 'Thời gian',
      render: (bill: Bill) => <span className="text-gray-500 text-sm">{new Date(bill.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute:'2-digit' })}</span>
    },
    {
      accessor: 'status',
      title: 'Trạng thái',
      render: (bill: Bill) => (
        <Badge className={cn(
          bill.status === 'paid' ? 'bg-emerald-500' : 'bg-orange-500'
        )}>
          {bill.status === 'paid' ? 'Đã thanh toán' : 'Chờ thanh toán'}
        </Badge>
      )
    },
    {
      accessor: 'actions',
      title: 'Thao tác',
      textAlign: 'right',
      render: (bill: Bill) => (
        <div className="flex justify-end gap-2">
           {bill.status === 'pending' && (
             <>
               {bill.paymentMethod === 'cash' ? (
                 <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleConfirmCashPayment(bill.id)}>
                   <CreditCard className="w-4 h-4 mr-1" /> Xác nhận
                 </Button>
               ) : (
                  <>
                  <Button size="sm" variant="outline" onClick={() => handleApplyDiscount(bill.id)}>
                    <Percent className="w-4 h-4" />
                  </Button>
                  <Button size="sm" onClick={() => handleProcessPayment(bill.id)}>
                     Thanh toán
                  </Button>
                  </>
               )}
             </>
           )}
           <Button size="sm" variant="secondary" onClick={() => handlePrintBill(bill.id)}>
             <Printer className="w-4 h-4" />
           </Button>
        </div>
      )
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', href: paths.dashboard.home },
    { label: 'Waiter Board', href: paths.staff.waiterBills },
    { label: 'Bills' },
  ];

  return (
    <Page title="Quản lý hóa đơn">
      <PageHeader title="Quản lý hóa đơn" breadcrumbs={breadcrumbs} />

      <DataTable.Container>       
        <DataTable.Tabs 
            tabs={[
                { value: 'pending', label: 'Chờ thanh toán', color: 'orange' },
                { value: 'paid', label: 'Lịch sử giao dịch', color: 'green' }
            ]}
            onChange={setActiveTab}
        />

        <DataTable.Content>
            <DataTable.Table 
                records={paginatedBills}
                columns={columns as any}
                page={page}
                onPageChange={setPage}
                recordsPerPage={limit}
                onRecordsPerPageChange={setLimit}
                totalRecords={filteredBills.length}
                fetching={isLoading}
            />
        </DataTable.Content>
      </DataTable.Container>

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
