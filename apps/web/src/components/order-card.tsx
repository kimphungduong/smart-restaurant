import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Order, OrderStatus, OrderStatusType } from '@/api/entities';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface OrderCardProps {
  order: Order;
  onAccept?: (orderId: string) => void;
  onReject?: (orderId: string) => void;
  onServe?: (orderId: string) => void;
  showActions?: boolean;
  isLoading?: boolean;
}

const statusColors: Record<OrderStatusType, string> = {
  [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [OrderStatus.ACCEPTED]: 'bg-blue-100 text-blue-800 border-blue-200',
  [OrderStatus.PREPARING]: 'bg-purple-100 text-purple-800 border-purple-200',
  [OrderStatus.READY]: 'bg-green-100 text-green-800 border-green-200',
  [OrderStatus.SERVED]: 'bg-gray-100 text-gray-800 border-gray-200',
  [OrderStatus.COMPLETED]: 'bg-gray-100 text-gray-800 border-gray-200',
  [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800 border-red-200',
};

const statusLabels: Record<OrderStatusType, string> = {
  [OrderStatus.PENDING]: 'Chờ xác nhận',
  [OrderStatus.ACCEPTED]: 'Đã chấp nhận',
  [OrderStatus.PREPARING]: 'Đang chuẩn bị',
  [OrderStatus.READY]: 'Sẵn sàng',
  [OrderStatus.SERVED]: 'Đã phục vụ',
  [OrderStatus.COMPLETED]: 'Hoàn thành',
  [OrderStatus.CANCELLED]: 'Đã hủy',
};

export function OrderCard({
  order,
  onAccept,
  onReject,
  onServe,
  showActions = true,
  isLoading = false,
}: OrderCardProps) {
  const timeAgo = formatDistanceToNow(new Date(order.createdAt), {
    addSuffix: true,
    locale: vi,
  });

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-bold">Bàn {order.tableId}</CardTitle>
            <CardDescription className="text-sm">
              {timeAgo} • {order.items.length} món
            </CardDescription>
          </div>
          <Badge className={`${statusColors[order.status]} border`}>
            {statusLabels[order.status]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Order Items */}
        <div className="space-y-2">
          {order.items.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="flex items-start justify-between py-2 border-b last:border-0"
            >
              <div className="flex-1">
                <p className="font-medium text-sm">
                  {item.quantity}x {item.menuItem?.name || 'Unknown Item'}
                </p>
                {item.modifiers && item.modifiers.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    + {item.modifiers.map((m) => m.name).join(', ')}
                  </p>
                )}
                {item.notes && (
                  <p className="text-xs text-muted-foreground italic mt-1">Ghi chú: {item.notes}</p>
                )}
              </div>
              <p className="font-semibold text-sm whitespace-nowrap ml-3">
                {(item.price * item.quantity).toLocaleString('vi-VN')}đ
              </p>
            </div>
          ))}
        </div>

        {/* Total Amount */}
        <div className="flex items-center justify-between pt-2 border-t">
          <p className="font-bold">Tổng cộng</p>
          <p className="font-bold text-lg text-orange-600">
            {Number(order.totalAmount).toLocaleString('vi-VN')}đ
          </p>
        </div>

        {/* Order Notes */}
        {order.notes && (
          <div className="p-3 bg-muted rounded-md">
            <p className="text-xs font-medium text-muted-foreground mb-1">Ghi chú:</p>
            <p className="text-sm">{order.notes}</p>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2 pt-2">
            {order.status === OrderStatus.PENDING && (
              <>
                <Button
                  onClick={() => onAccept?.(order.id)}
                  disabled={isLoading}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <span className="material-symbols-outlined text-lg mr-2">check_circle</span>
                  Chấp nhận
                </Button>
                <Button
                  onClick={() => onReject?.(order.id)}
                  disabled={isLoading}
                  variant="destructive"
                  className="flex-1"
                >
                  <span className="material-symbols-outlined text-lg mr-2">cancel</span>
                  Từ chối
                </Button>
              </>
            )}
            {order.status === OrderStatus.READY && onServe && (
              <Button onClick={() => onServe(order.id)} disabled={isLoading} className="w-full">
                <span className="material-symbols-outlined text-lg mr-2">room_service</span>
                Đã phục vụ
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
