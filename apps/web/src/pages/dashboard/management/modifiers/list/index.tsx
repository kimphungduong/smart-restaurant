import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { ModifierList } from './modifier-list';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.modifiers.root },
  { label: 'Modifiers', href: paths.dashboard.management.modifiers.root },
  { label: 'List' },
];

export default function ModifierGroupsPage() {
  return (
    <Page title="Modifier Groups">
      <PageHeader title="Modifier Groups" breadcrumbs={breadcrumbs} />
      <ModifierList />
    </Page>
  );
}
