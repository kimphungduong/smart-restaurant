import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { DashboardContent } from './components/dashboard-content';

export default function DashboardPage() {
  return (
    <Page title="Trang chủ">
      <PageHeader title="Trang chủ" breadcrumbs={[{ label: 'Trang chủ' }]} />

      <DashboardContent />
    </Page>
  );
}
