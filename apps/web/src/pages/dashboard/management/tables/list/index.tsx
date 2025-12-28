import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { TablesList } from './table-list';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.tables.root },
  { label: 'Tables', href: paths.dashboard.management.tables.root },
  { label: 'List' },
];

export default function TablesPage() {
  return (
    <Page title="Tables List">
      <PageHeader title="Tables List" breadcrumbs={breadcrumbs} />
      <TablesList />
    </Page>
  );
}
