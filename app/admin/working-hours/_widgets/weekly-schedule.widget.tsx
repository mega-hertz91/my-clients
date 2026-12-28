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
  const [isPending, startTransition] = useTransition();

  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedSchedule);

  const handleDayChange = (updatedDay: UserSchedule) => {
    setDraft((prev) =>
      prev.map((day) => (day.dayOfWeek === updatedDay.dayOfWeek ? updatedDay : day))
    );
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
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Базовый график на неделю
          </h2>
          <p className="text-sm text-muted-foreground">
            Постоянное расписание работы и обеденных перерывов. Отгулы ниже перекрывают эти часы.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isDirty && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={handleReset}
            >
              Сбросить
            </Button>
          )}
          <Button
            type="button"
            variant="default"
            size="sm"
            disabled={!isDirty || isPending}
            onClick={handleSave}
          >
            {isPending ? 'Сохранение…' : 'Сохранить график'}
          </Button>
        </div>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {draft.map((day) => (
          <WeekDayRow
            key={day.dayOfWeek}
            day={day}
            disabled={isPending}
            onChange={handleDayChange}
          />
        ))}
      </div>
    </section>
  );
}
