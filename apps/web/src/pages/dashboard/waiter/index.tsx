import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ClipboardList, CreditCard, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { billApi } from '@/api/bill.api';
import { OrderStatus } from '@/api/entities';
import { waiterApi } from '@/api/waiter.api';
import { useWaiterOrders } from '@/hooks';
import { paths } from '@/routes/paths';

export default function WaiterDashboard() {
  const navigate = useNavigate();
  const { orders = [] } = useWaiterOrders();

  const { data: tables = [] } = useQuery({
    queryKey: ['assigned-tables'],
    queryFn: waiterApi.getAssignedTables,
  });

  const { data: bills = [] } = useQuery({
    queryKey: ['pending-bills'],
    queryFn: billApi.getPendingBills,
  });

  const pendingOrders = orders.filter((o) => o.status === OrderStatus.PENDING);
  const readyOrders = orders.filter((o) => o.status === OrderStatus.READY);
  const activeTables = tables.length;
  const pendingBills = bills.length;

  const cards = [
    {
      title: 'Quản lý đơn hàng',
      description: 'Xử lý các đơn hàng chờ xác nhận và sẵn sàng phục vụ',
      icon: ClipboardList,
      path: paths.staff.waiterOrders,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      stats: [
        { label: 'Chờ xác nhận', value: pendingOrders.length, color: 'text-amber-600' },
        { label: 'Sẵn sàng', value: readyOrders.length, color: 'text-emerald-600' },
      ],
    },
    {
      title: 'Quản lý bàn ăn',
      description: 'Xem trạng thái bàn ăn và tạo hóa đơn',
      icon: LayoutGrid,
      path: paths.staff.waiterTables,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      stats: [{ label: 'Bàn đang hoạt động', value: activeTables, color: 'text-purple-600' }],
    },
    {
      title: 'Quản lý hóa đơn',
      description: 'Xử lý thanh toán và in hóa đơn',
      icon: CreditCard,
      path: paths.staff.waiterBills,
      color: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
      stats: [{ label: 'Chờ thanh toán', value: pendingBills, color: 'text-amber-600' }],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Phục vụ nhà hàng</h1>
            <p className="text-gray-600 mt-2">
              Quản lý đơn hàng, bàn ăn và thanh toán một cách hiệu quả
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div
              key={card.path}
              onClick={() => navigate(card.path)}
              className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-gray-200"
            >
              {/* Card Header with Icon */}
              <div className={`${card.color} p-6 text-white relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12" />
                <div className="relative">
                  <div className="inline-flex p-3 bg-white/20 backdrop-blur-sm rounded-xl mb-4">
                    <card.icon className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">{card.title}</h2>
                  <p className="text-white/90 text-sm">{card.description}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="p-6 space-y-3">
                {card.stats.map((stat, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{stat.label}</span>
                    <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              <div className="px-6 pb-6">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium rounded-xl transition-colors group-hover:bg-gray-900 group-hover:text-white">
                  <span>Xem chi tiết</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 mb-1">Tổng đơn hàng</p>
            <p className="text-3xl font-bold text-gray-900">{orders.length}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 mb-1">Chờ xác nhận</p>
            <p className="text-3xl font-bold text-amber-600">{pendingOrders.length}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 mb-1">Bàn hoạt động</p>
            <p className="text-3xl font-bold text-purple-600">{activeTables}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 mb-1">Chờ thanh toán</p>
            <p className="text-3xl font-bold text-emerald-600">{pendingBills}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
