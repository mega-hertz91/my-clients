'use client';

import { ChevronDown, Clock, Coffee, X } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button, Input, Switch } from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import {
  DAY_OF_WEEK_LABELS,
  minutesToTimeString,
  timeStringToMinutes,
} from '../_types';

interface WeekDayRowProps {
  day: UserSchedule;
  expanded: boolean;
  disabled?: boolean;
  onToggleExpand: () => void;
  onChange: (updated: UserSchedule) => void;
}

const TIME_INPUT_CLASS =
  'h-9 w-full min-w-0 max-w-full appearance-none px-2 py-0 text-center text-sm leading-none tabular-nums md:text-sm [&::-webkit-date-and-time-value]:text-center [&::-webkit-calendar-picker-indicator]:m-0 [&::-webkit-calendar-picker-indicator]:p-0 lg:w-24';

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
  const hasBreak =
    day.breakStartMinutes !== null && day.breakEndMinutes !== null;

  const handleToggleWorking = (checked: boolean) => {
    onChange({
      ...day,
      isWorking: checked,
    });
  };

  const handleTimeChange = (
    field: 'startMinutes' | 'endMinutes' | 'breakStartMinutes' | 'breakEndMinutes',
    value: string
  ) => {
    const minutes = timeStringToMinutes(value);
    if (minutes === null) return;
    onChange({
      ...day,
      [field]: minutes,
    });
  };

  const handleAddBreak = () => {
    const defaultStart = Math.max(day.startMinutes, 780);
    const defaultEnd = Math.min(day.endMinutes, defaultStart + 60);
    const validStart = defaultStart < defaultEnd ? defaultStart : day.startMinutes;
    const validEnd = defaultStart < defaultEnd ? defaultEnd : day.endMinutes;
    onChange({
      ...day,
      breakStartMinutes: validStart,
      breakEndMinutes: validEnd,
    });
  };

  const handleRemoveBreak = () => {
    onChange({
      ...day,
      breakStartMinutes: null,
      breakEndMinutes: null,
    });
  };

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
          <span className="truncate text-sm font-medium text-foreground">
            {label.full}
          </span>
          <span className="truncate text-xs text-muted-foreground tabular-nums">
            {day.isWorking
              ? `${minutesToTimeString(day.startMinutes)}–${minutesToTimeString(day.endMinutes)}`
              : 'Выходной'}
          </span>
          {day.isWorking && (
            <ChevronDown
              className={cn(
                'ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200',
                expanded && 'rotate-180'
              )}
              aria-hidden="true"
            />
          )}
        </button>

        <Switch
          id={`day-working-${day.dayOfWeek}`}
          checked={day.isWorking}
          disabled={disabled}
          onCheckedChange={handleToggleWorking}
          aria-label={`${label.full}: ${day.isWorking ? 'рабочий день' : 'выходной'}`}
        />
      </div>

      {day.isWorking && expanded && (
        <div className="mt-2.5 flex min-w-0 flex-col gap-1.5 border-t border-border/60 pt-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Clock
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <div className="min-w-0 flex-1">
                <Input
                  type="time"
                  aria-label={`Начало рабочего дня: ${label.full}`}
                  value={minutesToTimeString(day.startMinutes)}
                  disabled={disabled}
                  onChange={(e) => handleTimeChange('startMinutes', e.target.value)}
                  className={TIME_INPUT_CLASS}
                />
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">—</span>
              <div className="min-w-0 flex-1">
                <Input
                  type="time"
                  aria-label={`Конец рабочего дня: ${label.full}`}
                  value={minutesToTimeString(day.endMinutes)}
                  disabled={disabled}
                  onChange={(e) => handleTimeChange('endMinutes', e.target.value)}
                  className={TIME_INPUT_CLASS}
                />
              </div>
            </div>
            {hasBreak ? (
              <span className="size-7 shrink-0" aria-hidden="true" />
            ) : (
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
            )}
          </div>

          {hasBreak && (
            <div className="flex min-w-0 items-center gap-2">
              <Coffee
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <div className="min-w-0 flex-1">
                  <Input
                    type="time"
                    aria-label={`Начало обеда: ${label.full}`}
                    value={minutesToTimeString(day.breakStartMinutes ?? 780)}
                    disabled={disabled}
                    onChange={(e) =>
                      handleTimeChange('breakStartMinutes', e.target.value)
                    }
                    className={TIME_INPUT_CLASS}
                  />
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">—</span>
                <div className="min-w-0 flex-1">
                  <Input
                    type="time"
                    aria-label={`Конец обеда: ${label.full}`}
                    value={minutesToTimeString(day.breakEndMinutes ?? 840)}
                    disabled={disabled}
                    onChange={(e) =>
                      handleTimeChange('breakEndMinutes', e.target.value)
                    }
                    className={TIME_INPUT_CLASS}
                  />
                </div>
              </div>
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
