'use client';

import { useEffect, useMemo, useRef } from 'react';
import { format, getISODay, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Loader2 } from 'lucide-react';
import { GroupedVirtuoso } from 'react-virtuoso';
import { cn } from '@/shared/lib/utils';
import { getWeekdayColorClasses } from '@/shared/lib/weekday-colors';
import { Badge } from '@/shared/ui';
import type { ScheduleBooking, ScheduleDayGroup } from '../_types/schedule.types';
import { CompactBookingRow } from './compact-booking-row';
import { EmptySchedule } from './empty-schedule';

interface ScheduleListProps {
  groups: ScheduleDayGroup[];
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onView: (booking: ScheduleBooking) => void;
  onRequestCancel: (booking: ScheduleBooking) => void;
}

function formatDayMeta(date: string) {
  try {
    const parsed = parseISO(date);
    return {
      dayOfWeek: getISODay(parsed),
      weekdayShort: format(parsed, 'EEEEEE', { locale: ru }),
      label: format(parsed, 'd MMMM, EEEE', { locale: ru }),
    };
  } catch {
    return { dayOfWeek: 1, weekdayShort: '?', label: date };
  }
}

function formatCountLabel(count: number): string {
  if (count === 1) return '1 запись';
  if (count >= 2 && count <= 4) return `${count} записи`;
  return `${count} записей`;
}

export function ScheduleList({
  groups, hasMore, isLoadingMore, onLoadMore, onView, onRequestCancel,
}: ScheduleListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasScrolledRef = useRef(false);

  const { groupCounts, flatBookings } = useMemo(() => {
    const counts: number[] = [];
    const flat: ScheduleBooking[] = [];
    for (const group of groups) {
      counts.push(group.bookings.length);
      for (const booking of group.bookings) flat.push(booking);
    }
    return { groupCounts: counts, flatBookings: flat };
  }, [groups]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!hasMore || isLoadingMore || !el) return;

    const onScroll = () => {
      if (window.scrollY <= 0) return;
      hasScrolledRef.current = true;
      if (el.getBoundingClientRect().top <= window.innerHeight + 180) onLoadMore();
    };
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting && hasScrolledRef.current) onLoadMore(); },
      { rootMargin: '180px 0px' }
    );
    window.addEventListener('scroll', onScroll, { passive: true });
    observer.observe(el);
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect(); };
  }, [hasMore, isLoadingMore, onLoadMore]);

  if (groups.length === 0) {
    return <EmptySchedule />;
  }

  return (
    <section className="flex flex-1 flex-col gap-3">
      <p className="text-xs font-medium text-muted-foreground">
        Дней: {groups.length} · записей: {flatBookings.length} · свайп вправо для отмены
      </p>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <GroupedVirtuoso
          useWindowScroll
          groupCounts={groupCounts}
          overscan={200}
          groupContent={(index) => {
            const group = groups[index];
            if (!group) return null;
            const meta = formatDayMeta(group.date);
            const color = getWeekdayColorClasses(meta.dayOfWeek);

            return (
              <div className="flex items-center justify-between border-b border-border bg-muted/90 px-3 py-2 backdrop-blur">
                <div className="flex min-w-0 items-center gap-2">
                  <span className={cn('rounded-md px-1.5 py-0.5 text-xs font-semibold uppercase', color.badge)}>
                    {meta.weekdayShort}
                  </span>
                  <span className="truncate text-xs font-semibold text-foreground">
                    {meta.label}
                  </span>
                  {group.isToday && <Badge variant="default" className="text-xs">Сегодня</Badge>}
                </div>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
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
                onRequestCancel={onRequestCancel}
              />
            );
          }}
        />
      </div>

      <div ref={sentinelRef} className="py-3 text-center text-xs text-muted-foreground">
        {isLoadingMore ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            <span>Загрузка следующих дней…</span>
          </span>
        ) : hasMore ? (
          <span>Прокрутите вниз для загрузки следующих дней</span>
        ) : (
          <span>Все подтверждённые записи загружены</span>
        )}
      </div>
    </section>
  );
}
