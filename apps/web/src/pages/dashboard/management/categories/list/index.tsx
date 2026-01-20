import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { CategoryTable } from './category-table';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.categories.root },
  { label: 'Danh mục', href: paths.dashboard.management.categories.root },
  { label: 'Danh sách' },
];

export default function CategoriesList() {
  return (
    <Page title="Danh sách danh mục">
      <PageHeader title="Danh sách danh mục" breadcrumbs={breadcrumbs} />
      <CategoryTable />
    </Page>
  );
}
