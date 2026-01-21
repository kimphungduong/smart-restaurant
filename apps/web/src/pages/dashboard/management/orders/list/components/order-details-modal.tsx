import { useRef } from 'react';
import { Clock, Printer, Receipt, Tag, X } from 'lucide-react';
import type { Order } from './order-card';

// Extended Order type to include items (locally for this component if needed,
// or shared if I move types out later. For now, I will assume Order will be updated)
// But to avoid circular dependency or type errors before I update OrderCard,
// I'll define an interface here extending the base one or just use a dummy one.
// Let's import the base Order and extend it.

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  note?: string;
  modifiers?: string[];
}

export interface OrderWithDetails extends Order {
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  orderNumber?: string;
}

interface OrderDetailsModalProps {
  order: OrderWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export function OrderDetailsModal({ order, isOpen, onClose }: OrderDetailsModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    const formatCurrency = (amount: number) =>
      new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Hóa đơn ${order.orderNumber || order.id.slice(-6).toUpperCase()}</title>
          <style>
            @page { margin: 0; }
            body { 
              font-family: 'Courier New', Courier, monospace; 
              width: 80mm; 
              margin: 0 auto; 
              padding: 10px;
              color: #000; 
              font-size: 12px;
              line-height: 1.4;
            }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .bold { font-weight: bold; }
            .uppercase { text-transform: uppercase; }
            .mb-10 { margin-bottom: 10px; }
            .mb-5 { margin-bottom: 5px; }
            .divider { 
              border-top: 1px dashed #000; 
              margin: 10px 0; 
            }
            .item-row { 
              display: flex; 
              justify-content: space-between; 
            }
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              font-weight: bold; 
              font-size: 14px; 
              margin-top: 5px;
            }
            .shop-name { font-size: 16px; margin-bottom: 5px; }
          </style>
        </head>
        <body>
           <div class="text-center mb-10">
              <div class="shop-name bold">SMART RESTAURANT</div>
              <div>123 Đường Ẩm Thực, Quận 1, TP.HCM</div>
              <div>Hotline: 1900 1234</div>
           </div>

           <div class="text-center mb-10">
              <h2 class="bold uppercase" style="margin: 0; font-size: 18px;">HÓA ĐƠN THANH TOÁN</h2>
           </div>

           <div class="mb-5">
             <div>Mã đơn: <span class="bold">#${order.orderNumber || order.id.slice(-6).toUpperCase()}</span></div>
             <div>Ngày: ${new Date(order.createdAt).toLocaleString('vi-VN')}</div>
             <div>Bàn: <span class="bold">${order.tableName}</span></div>
             <div>Thu ngân: Admin</div>
           </div>

           <div class="divider"></div>

           <!-- List Items -->
           <div class="mb-5">
             <div class="item-row bold mb-5">
                <span style="flex: 2">Món</span>
                <span style="flex: 1; text-align: center">SL</span>
                <span style="flex: 1; text-align: right">TT</span>
             </div>
             ${order.items
               .map(
                 (item) => `
              <div style="margin-bottom: 5px;">
                <div class="item-row">
                   <span style="flex: 2">${item.name}</span>
                   <span style="flex: 1; text-align: center">${item.quantity}</span>
                   <span style="flex: 1; text-align: right">${formatCurrency(item.price * item.quantity)}</span>
                </div>
              </div>
             `
               )
               .join('')}
           </div>

           <div class="divider"></div>

           <div class="mb-5">
              <div class="item-row">
                 <span>Tạm tính:</span>
                 <span>${formatCurrency(order.subtotal)}</span>
              </div>
              <div class="item-row">
                 <span>Thuế (VAT 8%):</span>
                 <span>${formatCurrency(order.tax)}</span>
              </div>
              ${
                order.discount > 0
                  ? `
              <div class="item-row">
                 <span>Giảm giá:</span>
                 <span>- ${formatCurrency(order.discount)}</span>
              </div>`
                  : ''
              }
           </div>

           <div class="divider"></div>

           <div class="total-row">
              <span>TỔNG CỘNG:</span>
              <span>${formatCurrency(order.totalAmount)}</span>
           </div>

           <div class="divider"></div>

           <div class="text-center" style="margin-top: 20px;">
              <div class="bold">Cảm ơn quý khách!</div>
              <div>Hẹn gặp lại</div>
              <div style="margin-top: 10px; font-size: 10px;">Powered by Smart Restaurant</div>
           </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '', 'width=400,height=600');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      // Wait for resources to load? No external resources usually.
      setTimeout(() => {
        printWindow.print();
        // printWindow.close(); 
      }, 250);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        ref={modalRef}
        className="w-full max-w-2xl bg-white dark:bg-[#1a1613] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-dashed border-gray-200 dark:border-gray-800 bg-[#f8f9fa] dark:bg-[#201c19]">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <Receipt size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {order.tableName}
              </h2>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>#{order.id.slice(0, 8)}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {new Date(order.createdAt).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <X size={24} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-0">
          {/* Order Items List */}
          <div className="max-h-[60vh] overflow-y-auto p-6 space-y-6">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4">
                {/* Quantity Badge */}
                <div className="flex-shrink-0 size-8 rounded-lg bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 flex items-center justify-center font-bold text-orange-600 dark:text-orange-400 text-sm">
                  {item.quantity}x
                </div>

                {/* Item Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate pr-4">
                      {item.name}
                    </h4>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                      }).format(item.price * item.quantity)}
                    </span>
                  </div>

                  {/* Modifiers & Notes */}
                  {item.modifiers && item.modifiers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-1.5">
                      {item.modifiers.map((mod, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.note && (
                    <div className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/10 p-2 rounded-md">
                      <Tag size={12} className="mt-0.5" />
                      <span>Ghi chú: {item.note}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-[#f8f9fa] dark:bg-[#201c19] border-t border-dashed border-gray-200 dark:border-gray-800">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Tạm tính ({order.itemsCount} món)</span>
              <span>
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                  order.subtotal
                )}
              </span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Thuế (VAT 8%)</span>
              <span>
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                  order.tax
                )}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Giảm giá</span>
                <span>
                  -{' '}
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                    order.discount
                  )}
                </span>
              </div>
            )}
            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
            <div className="flex justify-between items-center">
              <span className="text-base font-bold text-gray-900 dark:text-gray-100">
                Tổng cộng
              </span>
              <span className="text-xl font-bold text-primary">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                  order.totalAmount
                )}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-primary text-white font-bold shadow-lg hover:bg-[#d85e0b] transition-colors"
            >
              Đóng
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Printer size={20} />
              In hóa đơn
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
