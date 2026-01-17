import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { OrderList } from './list';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.orders.root },
  { label: 'Orders', href: paths.dashboard.management.orders.root },
  { label: 'List' },
];

export default function OrdersPage() {
  return (
    <Page title="Order Management">
      <PageHeader title="Order Management" breadcrumbs={breadcrumbs} />
      <OrderList />
    </Page>
  );
}
