import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { UserMetrics } from './users-metrics';
import { UsersTable } from './users-table';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.users.root },
  { label: 'Người dùng', href: paths.dashboard.management.users.root },
  { label: 'Danh sách' },
];
export default function ListUsersPage() {
  return (
    <Page title="Danh sách người dùng">
      <PageHeader title="Danh sách người dùng" breadcrumbs={breadcrumbs} />

      <div className="space-y-6">
        <UserMetrics />
        <UsersTable />
      </div>
    </Page>
  );
}
