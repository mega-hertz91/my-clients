'use client';

import { Clock, Coffee, X } from 'lucide-react';
import {
  Button, Drawer, DrawerBody, DrawerClose, DrawerContent,
  DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle,
} from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import {
  DAY_OF_WEEK_LABELS,
  minutesToTimeString,
  timeStringToMinutes,
} from '../_types';
import { TimeRangeRow } from './time-range-row';

interface WorkDayDrawerProps {
  day: UserSchedule | null;
  disabled?: boolean;
  onClose: () => void;
  onChange: (updated: UserSchedule) => void;
}

export function WorkDayDrawer({
  day,
  disabled = false,
  onClose,
  onChange,
}: WorkDayDrawerProps) {
  const label = day
    ? DAY_OF_WEEK_LABELS[day.dayOfWeek] ?? { short: String(day.dayOfWeek), full: `День ${day.dayOfWeek}` }
    : null;
  const hasBreak =
    day !== null && day.breakStartMinutes !== null && day.breakEndMinutes !== null;

  const handleTimeChange = (
    field: 'startMinutes' | 'endMinutes' | 'breakStartMinutes' | 'breakEndMinutes',
    value: string
  ) => {
    if (!day) return;
    const minutes = timeStringToMinutes(value);
    if (minutes !== null) onChange({ ...day, [field]: minutes });
  };

  const handleAddBreak = () => {
    if (!day) return;
    const start = Math.max(day.startMinutes, 780);
    const end = Math.min(day.endMinutes, start + 60);
    const valid = start < end;
    onChange({
      ...day,
      breakStartMinutes: valid ? start : day.startMinutes,
      breakEndMinutes: valid ? end : day.endMinutes,
    });
  };

  return (
    <Drawer open={day !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{label?.full ?? 'Настройка дня'}</DrawerTitle>
          <DrawerDescription>
            Укажите рабочие часы и при необходимости обеденный перерыв.
          </DrawerDescription>
        </DrawerHeader>

        {day && label && (
          <DrawerBody className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Рабочее время</p>
              <TimeRangeRow
                icon={<Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
                startValue={minutesToTimeString(day.startMinutes)}
                endValue={minutesToTimeString(day.endMinutes)}
                startLabel={`Начало рабочего дня: ${label.full}`}
                endLabel={`Конец рабочего дня: ${label.full}`}
                disabled={disabled}
                onStartChange={(val) => handleTimeChange('startMinutes', val)}
                onEndChange={(val) => handleTimeChange('endMinutes', val)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">Обеденный перерыв</p>
                {!hasBreak && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={handleAddBreak}
                  >
                    <Coffee className="mr-1.5 size-3.5" />
                    Добавить обед
                  </Button>
                )}
              </div>

              {hasBreak && (
                <TimeRangeRow
                  icon={<Coffee className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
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
                      onClick={() => onChange({ ...day, breakStartMinutes: null, breakEndMinutes: null })}
                      aria-label={`Убрать обед: ${label.full}`}
                      className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-4" />
                    </Button>
                  }
                />
              )}
            </div>
          </DrawerBody>
        )}

        <DrawerFooter>
          <DrawerClose
            render={
              <Button type="button" variant="default" size="lg" className="w-full">
                Готово
              </Button>
            }
          />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
