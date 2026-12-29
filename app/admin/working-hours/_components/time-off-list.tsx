'use client';

import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { CalendarOff, ChevronRight } from 'lucide-react';
import { SwipeableRow } from '@/shared/components/swipeable-row';
import { Badge } from '@/shared/ui';
import type { TimeOff } from '@/shared/types';
import { minutesToTimeString } from '../_types';

interface TimeOffListProps {
  items: TimeOff[];
  pendingDeleteId?: string | null;
  onSelect: (item: TimeOff) => void;
  onRequestDelete: (item: TimeOff) => void;
}

function formatDateLabel(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'd MMM yyyy', { locale: ru });
  } catch {
    return dateStr;
  }
}

export function TimeOffList({
  items,
  pendingDeleteId = null,
  onSelect,
  onRequestDelete,
}: TimeOffListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center">
        <CalendarOff className="mb-2 size-8 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">Отгулов пока нет</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Добавьте отпуск или частичное отсутствие — оно перекроет базовый график.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {items.map((item) => {
        const isRange = item.startDate !== item.endDate;
        const dateText = isRange
          ? `${formatDateLabel(item.startDate)} — ${formatDateLabel(item.endDate)}`
          : formatDateLabel(item.startDate);
        const timeText =
          !item.isFullDay && item.startMinutes !== null && item.endMinutes !== null
            ? `${minutesToTimeString(item.startMinutes)}–${minutesToTimeString(item.endMinutes)}`
            : null;

        return (
          <SwipeableRow
            key={item.id}
            actionLabel="Удалить"
            actionIcon="delete"
            disabled={pendingDeleteId === item.id}
            onTap={() => onSelect(item)}
            onSwipeAction={() => onRequestDelete(item)}
            className="border-b border-border last:border-b-0"
          >
            <div className="flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/40">
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{dateText}</span>
                  <Badge variant={item.isFullDay ? 'secondary' : 'outline'}>
                    {item.isFullDay ? 'Весь день' : timeText ?? 'Часть дня'}
                  </Badge>
                </div>
                {item.reason && (
                  <p className="truncate text-xs text-muted-foreground">{item.reason}</p>
                )}
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            </div>
          </SwipeableRow>
        );
      })}
    </div>
  );
}
