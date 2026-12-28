'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/lib/utils';

const TABS = [
  { href: '/admin/working-hours', label: 'График', exact: true },
  { href: '/admin/working-hours/time-offs', label: 'Отгулы', exact: false },
];

export function WorkingHoursNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Разделы графика работы"
      className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
    >
      {TABS.map(({ href, label, exact }) => {
        const isActive = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'rounded-md py-1.5 text-center text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
