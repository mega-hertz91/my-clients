'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui';
import {
  bookingStatusSchema,
  type BookingStatus,
  type BookingStatusCount,
} from '@/shared/types';

interface RequestStatusFilterProps {
  items: BookingStatusCount;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидают',
  confirmed: 'Подтверждены',
  completed: 'Завершены',
  cancelled: 'Отменённые',
  no_show: 'Неявка',
};

export const BookingStatusFilter = ({ items }: RequestStatusFilterProps) => {
  const searchParams = useSearchParams();
  const parsed = bookingStatusSchema.safeParse(searchParams.get('status'));
  const currentStatus: BookingStatus = parsed.success ? parsed.data : 'pending';

  return (
    <nav
      aria-label="Фильтр заявок по статусу"
      className="mt-3 grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1"
    >
      {items.map((item) => {
        const isActive = currentStatus === item.status;

        return (
          <Link
            key={item.status}
            href={`?status=${item.status}`}
            scroll={false}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <span className="truncate">{STATUS_LABELS[item.status]}</span>
            <Badge
              variant="secondary"
              className={cn(
                'h-4 min-w-4 shrink-0 border-transparent px-1.5 py-0 text-[11px] tabular-nums',
                isActive && 'bg-primary-foreground/20 text-primary-foreground'
              )}
            >
              {item.count}
            </Badge>
          </Link>
        );
      })}
    </nav>
  );
};
