'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui';
import type { UserSchedule } from '@/shared/types';
import { updateWeeklyScheduleAction } from '../_actions';
import { WeekDayRow, WorkDayDrawer } from '../_components';

interface WeeklyScheduleWidgetProps {
  initialSchedule: UserSchedule[];
}

export function WeeklyScheduleWidget({
  initialSchedule,
}: WeeklyScheduleWidgetProps) {
  const [savedSchedule, setSavedSchedule] = useState<UserSchedule[]>(initialSchedule);
  const [draft, setDraft] = useState<UserSchedule[]>(initialSchedule);
  const [editingDayOfWeek, setEditingDayOfWeek] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedSchedule);
  const editingDay =
    editingDayOfWeek !== null
      ? draft.find((d) => d.dayOfWeek === editingDayOfWeek) ?? null
      : null;

  const handleDayChange = (updatedDay: UserSchedule) => {
    setDraft((prev) =>
      prev.map((day) => (day.dayOfWeek === updatedDay.dayOfWeek ? updatedDay : day))
    );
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
        Переключите день или нажмите на рабочий день, чтобы настроить часы и обед.
      </p>

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {draft.map((day) => (
          <WeekDayRow
            key={day.dayOfWeek}
            day={day}
            disabled={isPending}
            onOpenDrawer={() => setEditingDayOfWeek(day.dayOfWeek)}
            onToggleWorking={(isWorking) => handleDayChange({ ...day, isWorking })}
          />
        ))}
      </div>

      {(isDirty || isPending) && (
        <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={() => setDraft(savedSchedule)}
            className="w-full"
          >
            Отменить
          </Button>
          <Button
            type="button"
            variant="default"
            size="lg"
            disabled={isPending}
            onClick={handleSave}
            className="w-full"
          >
            {isPending ? 'Сохранение…' : 'Сохранить'}
          </Button>
        </div>
      )}

      <WorkDayDrawer
        day={editingDay}
        disabled={isPending}
        onClose={() => setEditingDayOfWeek(null)}
        onChange={handleDayChange}
      />
    </section>
  );
}
