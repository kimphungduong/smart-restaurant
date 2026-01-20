import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { OrderList } from './list';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.orders.root },
  { label: 'Đơn hàng', href: paths.dashboard.management.orders.root },
  { label: 'Danh sách' },
];

export default function OrdersPage() {
  return (
    <Page title="Quản lý đơn hàng">
      <PageHeader title="Quản lý đơn hàng" breadcrumbs={breadcrumbs} />
      <OrderList />
    </Page>
  );
}
