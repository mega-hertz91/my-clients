'use client';

import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Calendar, Loader2, Plus } from 'lucide-react';
import { GroupedVirtuoso } from 'react-virtuoso';

import { Badge, Button } from '@/shared/ui';
import type {
  ScheduleBooking,
  ScheduleDayGroup,
} from '../_types/schedule.types';
import { CompactBookingRow } from './compact-booking-row';
import { EmptySchedule } from './empty-schedule';

interface ScheduleListProps {
  groups: ScheduleDayGroup[];
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onView: (booking: ScheduleBooking) => void;
  onEdit: (booking: ScheduleBooking) => void;
  onCancel: (id: string) => void;
}

function formatDayHeading(date: string): string {
  try {
    return format(parseISO(date), 'EEEE, d MMMM yyyy', { locale: ru });
  } catch {
    return date;
  }
}

function formatCountLabel(count: number): string {
  if (count === 1) return '1 запись';
  if (count >= 2 && count <= 4) return `${count} записи`;
  return `${count} записей`;
}

export function ScheduleList({
  groups,
  hasMore,
  isLoadingMore,
  onLoadMore,
  onView,
  onEdit,
  onCancel,
}: ScheduleListProps) {
  const { groupCounts, flatBookings } = useMemo(() => {
    const counts: number[] = [];
    const flat: ScheduleBooking[] = [];

    for (const group of groups) {
      counts.push(group.bookings.length);
      for (const booking of group.bookings) {
        flat.push(booking);
      }
    }

    return { groupCounts: counts, flatBookings: flat };
  }, [groups]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">
          Загружено дней: {groups.length} · записей: {flatBookings.length}
        </p>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Plus className="size-4" />
          <span>Быстрая запись</span>
        </Button>
      </div>

      {groups.length === 0 ? (
        <EmptySchedule />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <GroupedVirtuoso
            useWindowScroll
            groupCounts={groupCounts}
            overscan={200}
            endReached={onLoadMore}
            groupContent={(index) => {
              const group = groups[index];
              if (!group) return null;

              return (
                <div className="flex items-center justify-between border-b border-border bg-muted/90 px-3 py-2 backdrop-blur">
                  <div className="flex min-w-0 items-center gap-2">
                    <Calendar
                      className="size-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="truncate text-xs font-semibold text-foreground capitalize">
                      {formatDayHeading(group.date)}
                    </span>
                    {group.isToday && (
                      <Badge variant="default" className="text-[10px]">
                        Сегодня
                      </Badge>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                    {formatCountLabel(group.totalCount)}
                  </span>
                </div>
              );
            }}
            itemContent={(index) => {
              const booking = flatBookings[index];
              if (!booking) return null;

              return (
                <CompactBookingRow
                  booking={booking}
                  onView={onView}
                  onEdit={onEdit}
                  onCancel={onCancel}
                />
              );
            }}
            components={{
              Footer: () =>
                isLoadingMore ? (
                  <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    <span>Загрузка следующих дней…</span>
                  </div>
                ) : hasMore ? (
                  <div className="py-3 text-center text-xs text-muted-foreground">
                    Прокрутите ниже, чтобы загрузить ещё
                  </div>
                ) : (
                  <div className="py-3 text-center text-xs text-muted-foreground">
                    Все подтверждённые записи загружены
                  </div>
                ),
            }}
          />
        </div>
      )}
    </div>
  );
}
