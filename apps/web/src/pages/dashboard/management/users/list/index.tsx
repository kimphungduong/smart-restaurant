import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { UserMetrics } from './users-metrics';
import { UsersTable } from './users-table';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.users.root },
  { label: 'Users', href: paths.dashboard.management.users.root },
  { label: 'List' },
];
export default function ListUsersPage() {
  return (
    <Page title="List users">
      <PageHeader title="List users" breadcrumbs={breadcrumbs} />

      <div className="space-y-6">
        <UserMetrics />
        <UsersTable />
      </div>
    </Page>
  );
}
