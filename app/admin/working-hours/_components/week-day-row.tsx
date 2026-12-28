'use client';

import { Coffee, X } from 'lucide-react';
import { Button, Input, Switch } from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import {
  DAY_OF_WEEK_LABELS,
  minutesToTimeString,
  timeStringToMinutes,
} from '../_types';

interface WeekDayRowProps {
  day: UserSchedule;
  disabled?: boolean;
  onChange: (updated: UserSchedule) => void;
}

export function WeekDayRow({ day, disabled = false, onChange }: WeekDayRowProps) {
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
    <div className="flex flex-col gap-2 px-3.5 py-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
      <div className="flex items-center justify-between gap-3 lg:w-44 lg:shrink-0">
        <div className="flex min-w-0 items-center gap-2">
          <label
            htmlFor={`day-working-${day.dayOfWeek}`}
            className="cursor-pointer truncate text-sm font-medium text-foreground select-none"
          >
            {label.full}
          </label>
          {!day.isWorking && (
            <span className="text-xs text-muted-foreground">Выходной</span>
          )}
        </div>
        <Switch
          id={`day-working-${day.dayOfWeek}`}
          checked={day.isWorking}
          disabled={disabled}
          onCheckedChange={handleToggleWorking}
          aria-label={`${label.full}: ${day.isWorking ? 'рабочий день' : 'выходной'}`}
        />
      </div>

      {day.isWorking ? (
        <div className="flex flex-1 flex-col gap-1.5 lg:flex-row lg:items-center lg:justify-end lg:gap-3">
          <div className="flex items-center gap-2">
            <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-1.5 lg:flex lg:flex-none">
              <Input
                type="time"
                aria-label={`Начало рабочего дня: ${label.full}`}
                value={minutesToTimeString(day.startMinutes)}
                disabled={disabled}
                onChange={(e) => handleTimeChange('startMinutes', e.target.value)}
                className="h-8 min-w-0 px-2 text-sm tabular-nums lg:w-[6.5rem]"
              />
              <span className="text-xs text-muted-foreground">—</span>
              <Input
                type="time"
                aria-label={`Конец рабочего дня: ${label.full}`}
                value={minutesToTimeString(day.endMinutes)}
                disabled={disabled}
                onChange={(e) => handleTimeChange('endMinutes', e.target.value)}
                className="h-8 min-w-0 px-2 text-sm tabular-nums lg:w-[6.5rem]"
              />
            </div>

            {!hasBreak && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={handleAddBreak}
                className="h-8 shrink-0 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <Coffee className="mr-1 h-3.5 w-3.5" />
                Обед
              </Button>
            )}
          </div>

          {hasBreak && (
            <div className="flex items-center gap-2">
              <div className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                <Coffee className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Обед</span>
              </div>
              <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-1.5 lg:flex lg:flex-none">
                <Input
                  type="time"
                  aria-label={`Начало обеда: ${label.full}`}
                  value={minutesToTimeString(day.breakStartMinutes ?? 780)}
                  disabled={disabled}
                  onChange={(e) =>
                    handleTimeChange('breakStartMinutes', e.target.value)
                  }
                  className="h-8 min-w-0 px-2 text-sm tabular-nums lg:w-[6.5rem]"
                />
                <span className="text-xs text-muted-foreground">—</span>
                <Input
                  type="time"
                  aria-label={`Конец обеда: ${label.full}`}
                  value={minutesToTimeString(day.breakEndMinutes ?? 840)}
                  disabled={disabled}
                  onChange={(e) =>
                    handleTimeChange('breakEndMinutes', e.target.value)
                  }
                  className="h-8 min-w-0 px-2 text-sm tabular-nums lg:w-[6.5rem]"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={disabled}
                onClick={handleRemoveBreak}
                aria-label={`Убрать обед: ${label.full}`}
                title="Убрать обед"
                className="h-8 w-8 shrink-0"
              >
                <X className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
