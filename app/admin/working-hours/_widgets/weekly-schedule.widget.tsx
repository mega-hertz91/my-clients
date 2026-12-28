'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import { updateWeeklyScheduleAction } from '../_actions';
import { WeekDayRow } from '../_components';

interface WeeklyScheduleWidgetProps {
  initialSchedule: UserSchedule[];
}

export function WeeklyScheduleWidget({
  initialSchedule,
}: WeeklyScheduleWidgetProps) {
  const [savedSchedule, setSavedSchedule] = useState<UserSchedule[]>(initialSchedule);
  const [draft, setDraft] = useState<UserSchedule[]>(initialSchedule);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(() => new Set());
  const [isPending, startTransition] = useTransition();

  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedSchedule);

  const handleDayChange = (updatedDay: UserSchedule) => {
    setDraft((prev) =>
      prev.map((day) => (day.dayOfWeek === updatedDay.dayOfWeek ? updatedDay : day))
    );
    if (!updatedDay.isWorking && expandedDays.has(updatedDay.dayOfWeek)) {
      setExpandedDays((prev) => {
        const next = new Set(prev);
        next.delete(updatedDay.dayOfWeek);
        return next;
      });
    }
  };

  const handleToggleExpand = (dayOfWeek: number) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayOfWeek)) {
        next.delete(dayOfWeek);
      } else {
        next.add(dayOfWeek);
      }
      return next;
    });
  };

  const handleReset = () => {
    setDraft(savedSchedule);
  };

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateWeeklyScheduleAction({ schedule: draft });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setSavedSchedule(result.data);
      setDraft(result.data);
      toast.success('Базовый график работы сохранён');
    });
  };

  return (
    <section className="flex flex-1 flex-col gap-4">
      <p className="text-xs text-muted-foreground">
        Нажмите на рабочий день, чтобы изменить часы работы и обеденный перерыв.
      </p>

      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {draft.map((day) => (
          <WeekDayRow
            key={day.dayOfWeek}
            day={day}
            expanded={expandedDays.has(day.dayOfWeek)}
            disabled={isPending}
            onToggleExpand={() => handleToggleExpand(day.dayOfWeek)}
            onChange={handleDayChange}
          />
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={!isDirty || isPending}
          onClick={handleReset}
          className="w-full"
        >
          Отменить
        </Button>
        <Button
          type="button"
          variant="default"
          size="lg"
          disabled={!isDirty || isPending}
          onClick={handleSave}
          className="w-full"
        >
          {isPending ? 'Сохранение…' : 'Сохранить'}
        </Button>
      </div>
    </section>
  );
}
