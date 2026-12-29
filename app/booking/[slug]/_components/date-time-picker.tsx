'use client';

import { CalendarDays, Clock } from 'lucide-react';
import { cn, formatMinutesToTime } from '@/shared/lib/utils';
import { getWeekdayColorClasses } from '@/shared/lib/weekday-colors';
import { Skeleton } from '@/shared/ui';
import type { BookingDateOption } from '../_types';

interface DateTimePickerProps {
  dateOptions: BookingDateOption[];
  selectedDate: string | null;
  slots: number[];
  selectedSlot: number | null;
  hasSelectedServices: boolean;
  isLoadingSlots: boolean;
  onSelectDate: (dateIso: string) => void;
  onSelectSlot: (minutes: number) => void;
}

export function DateTimePicker({
  dateOptions,
  selectedDate,
  slots,
  selectedSlot,
  hasSelectedServices,
  isLoadingSlots,
  onSelectDate,
  onSelectSlot,
}: DateTimePickerProps) {
  return (
    <section className="space-y-4">
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5">
          <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-foreground">Выберите дату</h2>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {dateOptions.map((opt) => {
            const isSelected = selectedDate === opt.dateIso;
            const dayColor = getWeekdayColorClasses(opt.dayOfWeek);
            return (
              <button
                key={opt.dateIso}
                type="button"
                disabled={opt.isDisabled}
                aria-pressed={isSelected}
                onClick={() => onSelectDate(opt.dateIso)}
                className={cn(
                  'flex min-w-14 shrink-0 flex-col items-center rounded-xl border px-2 py-2 text-center transition-colors',
                  opt.isDisabled &&
                    'cursor-not-allowed border-border/50 bg-muted/40 text-muted-foreground/50',
                  !opt.isDisabled &&
                    !isSelected &&
                    'border-border bg-card text-foreground hover:bg-muted',
                  isSelected &&
                    'border-primary bg-primary text-primary-foreground'
                )}
              >
                <span
                  className={cn(
                    'text-[11px] font-semibold uppercase',
                    !isSelected && !opt.isDisabled && dayColor.text
                  )}
                >
                  {opt.weekdayShort}
                </span>
                <span className="text-base font-semibold tabular-nums">
                  {opt.dayNumber}
                </span>
                <span className="text-[10px] opacity-80">{opt.monthShort}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5">
          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-foreground">Свободное время</h2>
        </div>

        {!hasSelectedServices ? (
          <p className="rounded-xl border border-dashed border-border bg-card p-4 text-center text-xs text-muted-foreground">
            Сначала выберите хотя бы одну услугу выше.
          </p>
        ) : !selectedDate ? (
          <p className="rounded-xl border border-dashed border-border bg-card p-4 text-center text-xs text-muted-foreground">
            Выберите доступную дату из списка выше.
          </p>
        ) : isLoadingSlots ? (
          <div className="grid grid-cols-4 gap-2" role="status">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : slots.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card p-4 text-center text-xs text-muted-foreground">
            На выбранную дату нет свободного времени. Попробуйте другой день.
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {slots.map((minutes) => {
              const isSelected = selectedSlot === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectSlot(minutes)}
                  className={cn(
                    'rounded-lg border py-2 text-center text-sm font-medium tabular-nums transition-colors',
                    isSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted'
                  )}
                >
                  {formatMinutesToTime(minutes)}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
