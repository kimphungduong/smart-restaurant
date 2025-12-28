import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { CategoryTable } from './category-table';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.categories.root },
  { label: 'Categories', href: paths.dashboard.management.categories.root },
  { label: 'List' },
];

export default function CategoriesList() {
  return (
    <Page title="Categories List">
      <PageHeader title="Categories List" breadcrumbs={breadcrumbs} />
      <CategoryTable />
    </Page>
  );
}
