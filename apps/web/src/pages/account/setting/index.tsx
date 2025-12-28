import { LogoutButton } from '@/components/buttons';
import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { paths } from '@/routes';
import { AccountSettingsForm, ChangePasswordForm } from './components';

const breadcrumbs = [
  { label: 'Dashboard', href: paths.dashboard.root },
  { label: 'Account', href: paths.account.settings },
  { label: 'Settings' },
];

export default function AccountSettingsPage() {
  return (
    <Page title="Account settings">
      <PageHeader title="Account settings" breadcrumbs={breadcrumbs} />

      <div className="flex flex-col gap-3 max-w-120">
        <Card>
          <CardHeader>
            <CardTitle>Basic information</CardTitle>
          </CardHeader>
          <CardContent>
            <AccountSettingsForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>

        <div>
          <LogoutButton />
        </div>
      </div>
    </Page>
  );
}
