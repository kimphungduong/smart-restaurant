import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { TablesList } from './table-list';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.tables.root },
  { label: 'Bàn ăn', href: paths.dashboard.management.tables.root },
  { label: 'Danh sách' },
];

export default function TablesPage() {
  return (
    <Page title="Danh sách bàn ăn">
      <PageHeader title="Danh sách bàn ăn" breadcrumbs={breadcrumbs} />
      <TablesList />
    </Page>
  );
}
