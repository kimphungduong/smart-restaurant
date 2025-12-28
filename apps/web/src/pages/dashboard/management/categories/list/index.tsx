import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';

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
      <div className="p-4">
        <h1 className="text-2xl font-semibold mb-4">Categories List</h1>
        {/* Categories list content goes here */}
      </div>
    </Page>
  );
}
