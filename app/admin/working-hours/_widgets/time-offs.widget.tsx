'use client';

import { useState, useTransition } from 'react';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/shared/components/confirm-action-dialog';
import { Button } from '@/shared/ui';
import type { TimeOff } from '@/shared/types';
import { createTimeOffAction, deleteTimeOffAction } from '../_actions';
import {
  CreateTimeOffDrawer,
  TimeOffDetailDrawer,
  TimeOffList,
  type TimeOffFormValues,
} from '../_components';
import { timeStringToMinutes } from '../_types';

interface TimeOffsWidgetProps {
  initialTimeOffs: TimeOff[];
}

function createInitialFormValues(): TimeOffFormValues {
  const today = format(new Date(), 'yyyy-MM-dd');
  return { isFullDay: true, startDate: today, endDate: today, startTime: '12:00', endTime: '16:00', reason: '' };
}

export function TimeOffsWidget({ initialTimeOffs }: TimeOffsWidgetProps) {
  const [items, setItems] = useState<TimeOff[]>(initialTimeOffs);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TimeOff | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<TimeOff | null>(null);
  const [values, setValues] = useState<TimeOffFormValues>(createInitialFormValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isCreating, startCreateTransition] = useTransition();

  const resetForm = () => { setValues(createInitialFormValues()); setFieldErrors({}); };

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
      setItems((prev) => [...prev, result.data].sort((a, b) => a.startDate.localeCompare(b.startDate)));
      toast.success('Отгул добавлен');
      setCreateOpen(false);
      resetForm();
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem) return;
    const id = confirmDeleteItem.id;
    setPendingDeleteId(id);
    const result = await deleteTimeOffAction({ id });
    setPendingDeleteId(null);
    if (!result.success) { toast.error(result.error); return; }
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedItem?.id === id) setSelectedItem(null);
    setConfirmDeleteItem(null);
    toast.success('Отгул удалён');
  };

  return (
    <section className="flex flex-1 flex-col gap-4">
      <p className="text-xs text-muted-foreground">
        Нажмите на отгул для деталей · свайп вправо для удаления.
      </p>

      <TimeOffList
        items={items}
        pendingDeleteId={pendingDeleteId}
        onSelect={setSelectedItem}
        onRequestDelete={setConfirmDeleteItem}
      />

      <div className="mt-auto pt-2">
        <Button type="button" variant="default" size="lg" className="w-full gap-1.5" onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          <span>Добавить отгул</span>
        </Button>
      </div>

      <CreateTimeOffDrawer
        open={createOpen}
        values={values}
        fieldErrors={fieldErrors}
        isSubmitting={isCreating}
        onOpenChange={(next) => { setCreateOpen(next); if (!next) resetForm(); }}
        onValuesChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
        onSubmit={handleCreate}
      />

      <TimeOffDetailDrawer
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onRequestDelete={setConfirmDeleteItem}
      />

      <ConfirmActionDialog
        open={confirmDeleteItem !== null}
        title="Удалить отгул?"
        description="Слоты в этот период снова станут доступны для записи."
        confirmLabel="Удалить"
        isPending={pendingDeleteId !== null}
        onOpenChange={(open) => { if (!open) setConfirmDeleteItem(null); }}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
