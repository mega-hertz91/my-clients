'use client';

import { useState, useTransition } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { TimeOff } from '@/shared/types';
import { createTimeOffAction, deleteTimeOffAction } from '../_actions';
import {
  CreateTimeOffDrawer,
  TimeOffList,
  type TimeOffFormValues,
} from '../_components';
import { timeStringToMinutes } from '../_types';

interface TimeOffsWidgetProps {
  initialTimeOffs: TimeOff[];
}

function createInitialFormValues(): TimeOffFormValues {
  const today = format(new Date(), 'yyyy-MM-dd');
  return {
    isFullDay: true,
    startDate: today,
    endDate: today,
    startTime: '12:00',
    endTime: '16:00',
    reason: '',
  };
}

export function TimeOffsWidget({ initialTimeOffs }: TimeOffsWidgetProps) {
  const [items, setItems] = useState<TimeOff[]>(initialTimeOffs);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<TimeOffFormValues>(createInitialFormValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isCreating, startCreateTransition] = useTransition();

  const resetForm = () => {
    setValues(createInitialFormValues());
    setFieldErrors({});
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    const payload = {
      startDate: values.startDate,
      endDate: values.isFullDay ? values.endDate : values.startDate,
      isFullDay: values.isFullDay,
      startMinutes: values.isFullDay ? null : timeStringToMinutes(values.startTime),
      endMinutes: values.isFullDay ? null : timeStringToMinutes(values.endTime),
      reason: values.reason.trim() || null,
    };

    startCreateTransition(async () => {
      const result = await createTimeOffAction(payload);
      if (!result.success) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        toast.error(result.error);
        return;
      }

      setItems((prev) =>
        [...prev, result.data].sort((a, b) =>
          a.startDate.localeCompare(b.startDate)
        )
      );
      toast.success('Отгул добавлен');
      setOpen(false);
      resetForm();
    });
  };

  const handleDelete = async (id: string) => {
    setPendingDeleteId(id);
    const result = await deleteTimeOffAction({ id });
    setPendingDeleteId(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.success('Отгул удалён');
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Отпуск или частичное отсутствие перекрывают рабочие часы и обед.
        </p>

        <CreateTimeOffDrawer
          open={open}
          values={values}
          fieldErrors={fieldErrors}
          isSubmitting={isCreating}
          onOpenChange={handleOpenChange}
          onValuesChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
          onSubmit={handleCreate}
        />
      </div>

      <TimeOffList
        items={items}
        pendingDeleteId={pendingDeleteId}
        onDelete={handleDelete}
      />
    </section>
  );
}
