import { Loader2 } from 'lucide-react';
import {
  PiArchiveDuotone,
  PiProhibitDuotone,
  PiPulseDuotone,
  PiUsersDuotone,
} from 'react-icons/pi';
import { MetricCard } from '@/components/metric-card';
import { useGetUsersMetrics } from '@/hooks/api/users';
import { formatInt } from '@/utilities/number';

export function UserMetrics() {
  const { data: resp, isLoading } = useGetUsersMetrics();
  // The API wraps metrics inside { statusCode, message, data }
  const metrics = resp?.data ?? { total: 0, byStatus: {} };

  const byStatus = metrics.byStatus ?? {};

  const cards = [
    {
      icon: PiUsersDuotone,
      title: 'Tổng số',
      value: metrics?.total ?? 0,
      iconColor: 'text-blue-500',
    },
    {
      icon: PiPulseDuotone,
      title: 'Hoạt động',
      value: byStatus.ACTIVE ?? 0,
      iconColor: 'text-teal-500',
    },
    {
      icon: PiProhibitDuotone,
      title: 'Chờ duyệt',
      value: byStatus.PENDING ?? 0,
      iconColor: 'text-orange-500',
    },
    {
      icon: PiProhibitDuotone,
      title: 'Tạm ngừng',
      value: byStatus.SUSPENDED ?? 0,
      iconColor: 'text-yellow-500',
    },
    {
      icon: PiArchiveDuotone,
      title: 'Không hoạt động',
      value: byStatus.INACTIVE ?? 0,
      iconColor: 'text-red-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card) => (
        <MetricCard.Root key={card.title}>
          <div className="flex items-center gap-4">
            <MetricCard.Icon className={card.iconColor}>
              <card.icon size="2rem" />
            </MetricCard.Icon>
            <div>
              <MetricCard.TextMuted>{card.title}</MetricCard.TextMuted>
              <MetricCard.TextEmphasis>
                {isLoading ? (
                  <Loader2 className={`h-5 w-5 animate-spin ${card.iconColor}`} />
                ) : (
                  formatInt(card.value ?? 0)
                )}
              </MetricCard.TextEmphasis>
            </div>
          </div>
        </MetricCard.Root>
      ))}
    </div>
  );
}
