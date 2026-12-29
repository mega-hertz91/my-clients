'use client';

import { usePathname } from 'next/navigation';
import { HeaderTabs } from '../../_components';

export function WorkingHoursNav() {
  const pathname = usePathname();

  return (
    <HeaderTabs
      ariaLabel="Разделы графика работы"
      items={[
        {
          key: 'schedule',
          href: '/admin/working-hours',
          label: 'График',
          isActive: pathname === '/admin/working-hours',
        },
        {
          key: 'time-offs',
          href: '/admin/working-hours/time-offs',
          label: 'Отгулы',
          isActive: pathname.startsWith('/admin/working-hours/time-offs'),
        },
      ]}
    />
  );
}
