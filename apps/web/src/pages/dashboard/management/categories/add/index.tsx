import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { paths } from '@/routes';
import { CategoryFormContent } from './category-form-content';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.home },
  { label: 'Quản lý', href: paths.dashboard.management.categories.root },
  { label: 'Danh mục', href: paths.dashboard.management.categories.root },
  { label: 'Thêm mới' },
];

export default function AddCategory() {
  return (
    <Page title="Thêm danh mục">
      <PageHeader title="Thêm danh mục" breadcrumbs={breadcrumbs} />
      <CategoryFormContent />
    </Page>
  );
}
