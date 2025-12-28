import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';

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
      <div className="p-4">
        <h1 className="text-2xl font-semibold mb-4">Add Category</h1>
        {/* Add category form goes here */}
      </div>
    </Page>
  );
}
