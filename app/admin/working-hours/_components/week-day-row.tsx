'use client';

import { ChevronDown, Clock, Coffee, X } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button, Switch } from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import {
  DAY_OF_WEEK_LABELS,
  minutesToTimeString,
  timeStringToMinutes,
} from '../_types';
import { TimeRangeRow } from './time-range-row';

interface WeekDayRowProps {
  day: UserSchedule;
  expanded: boolean;
  disabled?: boolean;
  onToggleExpand: () => void;
  onChange: (updated: UserSchedule) => void;
}

export function WeekDayRow({
  day,
  expanded,
  disabled = false,
  onToggleExpand,
  onChange,
}: WeekDayRowProps) {
  const label = DAY_OF_WEEK_LABELS[day.dayOfWeek] ?? {
    short: String(day.dayOfWeek),
    full: `День ${day.dayOfWeek}`,
  };
  const hasBreak = day.breakStartMinutes !== null && day.breakEndMinutes !== null;

  const handleTimeChange = (
    field: 'startMinutes' | 'endMinutes' | 'breakStartMinutes' | 'breakEndMinutes',
    value: string
  ) => {
    const minutes = timeStringToMinutes(value);
    if (minutes !== null) onChange({ ...day, [field]: minutes });
  };

  const handleAddBreak = () => {
    const start = Math.max(day.startMinutes, 780);
    const end = Math.min(day.endMinutes, start + 60);
    const valid = start < end;
    onChange({ ...day, breakStartMinutes: valid ? start : day.startMinutes, breakEndMinutes: valid ? end : day.endMinutes });
  };

  const handleRemoveBreak = () => onChange({ ...day, breakStartMinutes: null, breakEndMinutes: null });

  return (
    <div className="px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={!day.isWorking}
          onClick={onToggleExpand}
          aria-expanded={day.isWorking ? expanded : false}
          className={cn(
            'flex min-w-0 flex-1 items-center gap-2 text-left',
            day.isWorking ? 'cursor-pointer' : 'cursor-default'
          )}
        >
          <span className="truncate text-sm font-medium text-foreground">{label.full}</span>
          <span className="truncate text-xs text-muted-foreground tabular-nums">
            {day.isWorking
              ? `${minutesToTimeString(day.startMinutes)}–${minutesToTimeString(day.endMinutes)}`
              : 'Выходной'}
          </span>
          {day.isWorking && (
            <ChevronDown
              className={cn('ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200', expanded && 'rotate-180')}
              aria-hidden="true"
            />
          )}
        </button>

        <Switch
          id={`day-working-${day.dayOfWeek}`}
          checked={day.isWorking}
          disabled={disabled}
          onCheckedChange={(checked) => onChange({ ...day, isWorking: checked })}
          aria-label={`${label.full}: ${day.isWorking ? 'рабочий день' : 'выходной'}`}
        />
      </div>

      {day.isWorking && expanded && (
        <div className="mt-2.5 flex min-w-0 flex-col gap-1.5 border-t border-border/60 pt-2.5">
          <TimeRangeRow
            icon={<Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
            startValue={minutesToTimeString(day.startMinutes)}
            endValue={minutesToTimeString(day.endMinutes)}
            startLabel={`Начало рабочего дня: ${label.full}`}
            endLabel={`Конец рабочего дня: ${label.full}`}
            disabled={disabled}
            onStartChange={(val) => handleTimeChange('startMinutes', val)}
            onEndChange={(val) => handleTimeChange('endMinutes', val)}
            trailingAction={
              hasBreak ? undefined : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  onClick={handleAddBreak}
                  aria-label={`Добавить обед: ${label.full}`}
                  title="Добавить обед"
                  className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <Coffee className="size-3.5" />
                </Button>
              )
            }
          />

          {hasBreak && (
            <TimeRangeRow
              icon={<Coffee className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
              startValue={minutesToTimeString(day.breakStartMinutes ?? 780)}
              endValue={minutesToTimeString(day.breakEndMinutes ?? 840)}
              startLabel={`Начало обеда: ${label.full}`}
              endLabel={`Конец обеда: ${label.full}`}
              disabled={disabled}
              onStartChange={(val) => handleTimeChange('breakStartMinutes', val)}
              onEndChange={(val) => handleTimeChange('breakEndMinutes', val)}
              trailingAction={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  onClick={handleRemoveBreak}
                  aria-label={`Убрать обед: ${label.full}`}
                  title="Убрать обед"
                  className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </Button>
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
