import { useSearchParams } from 'react-router-dom';
import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { paths } from '@/routes';
import { AccountSettingsForm, ChangePasswordForm } from './components';

const breadcrumbs = [
  { label: 'Trang chủ', href: paths.dashboard.root },
  { label: 'Cài đặt tài khoản' },
];

export default function AccountSettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'general';

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <Page title="Cài đặt tài khoản">
      <div className="max-w-5xl mx-auto space-y-8 pb-10">
        <PageHeader title="Cài đặt tài khoản" breadcrumbs={breadcrumbs} />

        <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px] mb-8 bg-muted/50 p-1">
            <TabsTrigger 
              value="general" 
              className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
            >
              Thông tin chung
            </TabsTrigger>
            <TabsTrigger 
              value="password"
              className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
            >
              Bảo mật
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
            <div className="grid gap-6">
              <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
                 <div className="mb-6">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900">Hồ sơ cá nhân</h2>
                    <p className="text-sm text-gray-500 mt-1">Quản lý thông tin hồ sơ cá nhân của bạn</p>
                 </div>
                 <AccountSettingsForm />
              </div>
              

            </div>
          </TabsContent>

          <TabsContent value="password" className="space-y-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
             <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
                <div className="mb-6">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900">Mật khẩu & Bảo mật</h2>
                    <p className="text-sm text-gray-500 mt-1">Bảo vệ tài khoản của bạn với mật khẩu mạnh</p>
                 </div>
                 <ChangePasswordForm />
             </div>
          </TabsContent>
        </Tabs>
      </div>
    </Page>
  );
}
