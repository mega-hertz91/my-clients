'use client';

import { MoreHorizontal, Pencil, XCircle } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';
import type { ScheduleBooking } from '../_types/schedule.types';

interface CompactBookingRowProps {
  booking: ScheduleBooking;
  onView?: (booking: ScheduleBooking) => void;
  onEdit?: (booking: ScheduleBooking) => void;
  onCancel?: (id: string) => void;
}

function formatMinutes(minutes: number): string {
  const hh = Math.floor(minutes / 60);
  const mm = minutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function CompactBookingRow({
  booking,
  onView,
  onEdit,
  onCancel,
}: CompactBookingRowProps) {
  const servicesLabel = booking.servicesSnapshot.map((s) => s.title).join(', ');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onView?.(booking)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onView?.(booking);
        }
      }}
      className="flex cursor-pointer items-center gap-3 border-b border-border bg-card px-3 py-2.5 transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none"
    >
      <div className="w-12 shrink-0 text-right tabular-nums">
        <div className="text-sm font-semibold text-foreground leading-tight">
          {formatMinutes(booking.startMinutes)}
        </div>
        <div className="text-[11px] text-muted-foreground leading-tight">
          {booking.totalDurationMinutes} мин
        </div>
      </div>

      <div className="h-8 w-px shrink-0 bg-border" aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {booking.clientName}
          </span>
          <span className="shrink-0 text-xs font-medium text-foreground tabular-nums">
            {booking.totalPrice} ₽
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{servicesLabel}</span>
          <span className="hidden shrink-0 sm:inline">· {booking.clientPhone}</span>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          onClick={(e) => e.stopPropagation()}
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              aria-label={`Действия для записи ${booking.bookingCode}`}
            />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenuItem onClick={() => onEdit?.(booking)}>
            <Pencil className="mr-2 size-4" />
            Редактировать
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => onCancel?.(booking.id)}
          >
            <XCircle className="mr-2 size-4" />
            Отменить запись
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
