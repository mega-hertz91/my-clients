'use client';

import { ChevronRight } from 'lucide-react';
import { SwipeableRow } from '@/shared/components/swipeable-row';
import { formatMinutesToTime } from '@/shared/lib/utils';
import type { ScheduleBooking } from '../_types/schedule.types';

interface CompactBookingRowProps {
  booking: ScheduleBooking;
  onView: (booking: ScheduleBooking) => void;
  onRequestCancel: (booking: ScheduleBooking) => void;
}

export function CompactBookingRow({
  booking,
  onView,
  onRequestCancel,
}: CompactBookingRowProps) {
  const servicesLabel = booking.servicesSnapshot.map((s) => s.title).join(', ');

  return (
    <SwipeableRow
      actionLabel="Отменить"
      actionIcon="cancel"
      onTap={() => onView(booking)}
      onSwipeAction={() => onRequestCancel(booking)}
      className="border-b border-border last:border-b-0"
    >
      <div className="flex items-center gap-3 px-3.5 py-3 transition-colors hover:bg-muted/40">
        <div className="w-12 shrink-0 text-right tabular-nums">
          <div className="text-sm font-semibold leading-tight text-foreground">
            {formatMinutesToTime(booking.startMinutes)}
          </div>
          <div className="text-xs leading-tight text-muted-foreground">
            {booking.totalDurationMinutes} м
          </div>
        </div>

        <div className="h-8 w-px shrink-0 bg-border" aria-hidden="true" />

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
