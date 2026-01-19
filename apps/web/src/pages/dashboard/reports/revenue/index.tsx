import { useState } from 'react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { Page } from '@/components/page';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { paths } from '@/routes/paths';
import { RevenueReport } from '../components/revenue-report';

export default function RevenueReportPage() {
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date(),
  });

  return (
    <Page title="Báo cáo Doanh thu">
      <PageHeader
        title="Báo cáo Doanh thu"
        breadcrumbs={[
          { label: 'Dashboard', href: paths.dashboard.home },
          { label: 'Báo cáo', href: paths.dashboard.reports.root },
          { label: 'Doanh thu' },
        ]}
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant="outline"
              className={cn(
                'w-75 justify-start text-left font-normal',
                !date && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date?.from ? (
                date.to ? (
                  <>
                    {format(date.from, 'dd/MM/yyyy', { locale: vi })} -{' '}
                    {format(date.to, 'dd/MM/yyyy', { locale: vi })}
                  </>
                ) : (
                  format(date.from, 'dd/MM/yyyy', { locale: vi })
                )
              ) : (
                <span>Chọn khoảng thời gian</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={setDate}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </PageHeader>

      <RevenueReport dateRange={date} />
    </Page>
  );
}
