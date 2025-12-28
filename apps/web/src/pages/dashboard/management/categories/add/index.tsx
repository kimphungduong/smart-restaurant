import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { CategoryFormContent } from './category-form-content';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.home },
  { label: 'Management', href: paths.dashboard.management.categories.root },
  { label: 'Categories', href: paths.dashboard.management.categories.root },
  { label: 'Add' },
];

export default function AddCategory() {
  return (
    <Page title="Add Category">
      <PageHeader title="Add Category" breadcrumbs={breadcrumbs} />
      <CategoryFormContent />
    </Page>
  );
}
