'use client';

import { ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { getWeekdayColorClasses } from '@/shared/lib/weekday-colors';
import { Switch } from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import { DAY_OF_WEEK_LABELS, minutesToTimeString } from '../_types';

interface WeekDayRowProps {
  day: UserSchedule;
  disabled?: boolean;
  onOpenDrawer: () => void;
  onToggleWorking: (isWorking: boolean) => void;
}

export function WeekDayRow({
  day,
  disabled = false,
  onOpenDrawer,
  onToggleWorking,
}: WeekDayRowProps) {
  const label = DAY_OF_WEEK_LABELS[day.dayOfWeek] ?? {
    short: String(day.dayOfWeek),
    full: `День ${day.dayOfWeek}`,
  };
  const color = getWeekdayColorClasses(day.dayOfWeek);
  const hasBreak = day.breakStartMinutes !== null && day.breakEndMinutes !== null;

  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
      <button
        type="button"
        disabled={!day.isWorking}
        onClick={onOpenDrawer}
        className={cn(
          'flex min-w-0 flex-1 items-center gap-3 text-left',
          day.isWorking ? 'cursor-pointer' : 'cursor-default opacity-65'
        )}
      >
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold uppercase',
            color.badge
          )}
        >
          {label.short}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {label.full}
          </p>
          <p className="truncate text-xs text-muted-foreground tabular-nums">
            {day.isWorking
              ? hasBreak
                ? `${minutesToTimeString(day.startMinutes)}–${minutesToTimeString(day.endMinutes)} · обед ${minutesToTimeString(day.breakStartMinutes!)}–${minutesToTimeString(day.breakEndMinutes!)}`
                : `${minutesToTimeString(day.startMinutes)}–${minutesToTimeString(day.endMinutes)}`
              : 'Выходной'}
          </p>
        </div>

        {day.isWorking && (
          <ChevronRight
            className="size-4 shrink-0 text-muted-foreground/60"
            aria-hidden="true"
          />
        )}
      </button>

      <Switch
        id={`day-working-${day.dayOfWeek}`}
        checked={day.isWorking}
        disabled={disabled}
        onCheckedChange={onToggleWorking}
        aria-label={`${label.full}: ${day.isWorking ? 'рабочий день' : 'выходной'}`}
      />
    </div>
  );
}
