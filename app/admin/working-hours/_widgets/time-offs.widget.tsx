'use client';

import { useState, useTransition } from 'react';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldError,
  FieldLabel,
  Input,
} from '@/shared/ui';
import type { TimeOff } from '@/shared/types';
import { createTimeOffAction, deleteTimeOffAction } from '../_actions';
import { TimeOffList } from '../_components';
import { timeStringToMinutes } from '../_types';

interface TimeOffsWidgetProps {
  initialTimeOffs: TimeOff[];
}

function getTodayIso(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function TimeOffsWidget({ initialTimeOffs }: TimeOffsWidgetProps) {
  const [items, setItems] = useState<TimeOff[]>(initialTimeOffs);
  const [open, setOpen] = useState(false);
  const [isFullDay, setIsFullDay] = useState(true);
  const [startDate, setStartDate] = useState(getTodayIso);
  const [endDate, setEndDate] = useState(getTodayIso);
  const [startTime, setStartTime] = useState('12:00');
  const [endTime, setEndTime] = useState('16:00');
  const [reason, setReason] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isCreating, startCreateTransition] = useTransition();

  const resetForm = () => {
    const today = getTodayIso();
    setIsFullDay(true);
    setStartDate(today);
    setEndDate(today);
    setStartTime('12:00');
    setEndTime('16:00');
    setReason('');
    setFieldErrors({});
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    const payload = {
      startDate,
      endDate: isFullDay ? endDate : startDate,
      isFullDay,
      startMinutes: isFullDay ? null : timeStringToMinutes(startTime),
      endMinutes: isFullDay ? null : timeStringToMinutes(endTime),
      reason: reason.trim() || null,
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Отгулы и исключения
          </h2>
          <p className="text-sm text-muted-foreground">
            Отпуск, личные дела или частичное отсутствие — перекрывают рабочие часы и обед.
          </p>
        </div>

        <Dialog
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) resetForm();
          }}
        >
          <DialogTrigger
            render={
              <Button type="button" variant="outline" size="sm">
                <Plus className="mr-1.5 h-4 w-4" />
                Добавить отгул
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <DialogTitle>Новый отгул</DialogTitle>
            <DialogDescription>
              Укажите дату или интервал отсутствия. Выбранное время будет недоступно для записи.
            </DialogDescription>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={isFullDay ? 'default' : 'outline'}
                  onClick={() => setIsFullDay(true)}
                >
                  Весь день / период
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={!isFullDay ? 'default' : 'outline'}
                  onClick={() => setIsFullDay(false)}
                >
                  Часть дня
                </Button>
              </div>

              <div className={isFullDay ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
                <Field>
                  <FieldLabel htmlFor="timeoff-start-date">
                    {isFullDay ? 'Дата начала' : 'Дата'}
                  </FieldLabel>
                  <Input
                    id="timeoff-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      const next = e.target.value;
                      setStartDate(next);
                      if (endDate < next) setEndDate(next);
                    }}
                    required
                  />
                  {fieldErrors.startDate && (
                    <FieldError>{fieldErrors.startDate[0]}</FieldError>
                  )}
                </Field>

                {isFullDay && (
                  <Field>
                    <FieldLabel htmlFor="timeoff-end-date">Дата окончания</FieldLabel>
                    <Input
                      id="timeoff-end-date"
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                    {fieldErrors.endDate && (
                      <FieldError>{fieldErrors.endDate[0]}</FieldError>
                    )}
                  </Field>
                )}
              </div>

              {!isFullDay && (
                <div className="grid grid-cols-2 gap-3">
                  <Field>
                    <FieldLabel htmlFor="timeoff-start-time">С</FieldLabel>
                    <Input
                      id="timeoff-start-time"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                    />
                    {fieldErrors.startMinutes && (
                      <FieldError>{fieldErrors.startMinutes[0]}</FieldError>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="timeoff-end-time">До</FieldLabel>
                    <Input
                      id="timeoff-end-time"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                    />
                    {fieldErrors.endMinutes && (
                      <FieldError>{fieldErrors.endMinutes[0]}</FieldError>
                    )}
                  </Field>
                </div>
              )}

              <Field>
                <FieldLabel htmlFor="timeoff-reason">Причина (необязательно)</FieldLabel>
                <Input
                  id="timeoff-reason"
                  type="text"
                  maxLength={255}
                  placeholder="Например, отпуск или визит к врачу"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                {fieldErrors.reason && (
                  <FieldError>{fieldErrors.reason[0]}</FieldError>
                )}
              </Field>

              <div className="flex justify-end gap-2 pt-2">
                <DialogClose
                  render={
                    <Button type="button" variant="outline" disabled={isCreating}>
                      Отмена
                    </Button>
                  }
                />
                <Button type="submit" variant="default" disabled={isCreating}>
                  {isCreating ? 'Сохранение…' : 'Сохранить'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <TimeOffList
        items={items}
        pendingDeleteId={pendingDeleteId}
        onDelete={handleDelete}
      />
    </section>
  );
}
