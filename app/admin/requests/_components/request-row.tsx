'use client';

import { format, getISODay, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { ChevronRight } from 'lucide-react';
import { SwipeableRow } from '@/shared/components/swipeable-row';
import { cn, formatMinutesToTime } from '@/shared/lib/utils';
import { getWeekdayColorClasses } from '@/shared/lib/weekday-colors';
import type { Booking } from '@/shared/types';

interface RequestRowProps {
  booking: Booking;
  onSelect: (booking: Booking) => void;
  onRequestReject: (booking: Booking) => void;
}

export function RequestRow({
  booking,
  onSelect,
  onRequestReject,
}: RequestRowProps) {
  const parsedDate = parseISO(booking.bookingDate);
  const dateLabel = format(parsedDate, 'd MMM', { locale: ru });
  const weekdayShort = format(parsedDate, 'EEEEEE', { locale: ru });
  const color = getWeekdayColorClasses(getISODay(parsedDate));
  const servicesLabel = booking.servicesSnapshot.map((s) => s.title).join(', ');
  const canReject = booking.status !== 'cancelled';

  return (
    <SwipeableRow
      actionLabel="Отклонить"
      actionIcon="cancel"
      onTap={() => onSelect(booking)}
      onSwipeAction={canReject ? () => onRequestReject(booking) : undefined}
      className="border-b border-border last:border-b-0"
    >
      <div className="flex items-center gap-3 px-3.5 py-3 transition-colors hover:bg-muted/40">
        <div className="flex w-14 shrink-0 flex-col items-center gap-0.5 tabular-nums">
          <span className={cn('rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase', color.badge)}>
            {weekdayShort} · {dateLabel}
          </span>
          <span className="text-xs font-semibold text-foreground">
            {formatMinutesToTime(booking.startMinutes)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-medium text-foreground">
              {booking.clientName}
            </span>
            <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
              {booking.totalPrice} ₽
            </span>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {servicesLabel}
          </p>
        </div>

        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground/60"
          aria-hidden="true"
        />
      </div>
    </SwipeableRow>
  );
}
