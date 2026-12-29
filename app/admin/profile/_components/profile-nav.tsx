'use client';

import { usePathname } from 'next/navigation';
import { HeaderTabs } from '../../_components';

export function ProfileNav() {
  const pathname = usePathname();

  return (
    <HeaderTabs
      ariaLabel="Разделы настроек"
      items={[
        {
          key: 'profile',
          href: '/admin/profile',
          label: 'Профиль',
          isActive: pathname === '/admin/profile',
        },
        {
          key: 'locations',
          href: '/admin/profile/locations',
          label: 'Локации',
          isActive: pathname.startsWith('/admin/profile/locations'),
        },
      ]}
    />
  );
}
