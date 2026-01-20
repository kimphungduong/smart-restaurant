import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { ModifierList } from './modifier-list';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.modifiers.root },
  { label: 'Bổ sung', href: paths.dashboard.management.modifiers.root },
  { label: 'Danh sách' },
];

export default function ModifierGroupsPage() {
  return (
    <Page title="Nhóm bổ sung">
      <PageHeader title="Nhóm bổ sung" breadcrumbs={breadcrumbs} />
      <ModifierList />
    </Page>
  );
}
