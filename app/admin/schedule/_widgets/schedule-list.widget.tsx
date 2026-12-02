'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

import type { Booking } from '@/shared/types/entity/booking.type';
import { Button } from '@/shared/ui';
import { cancelBookingAction, createBookingAction } from '../_actions/booking.actions';
import { DayGroup } from '../_components/day-group';
import { EmptySchedule } from '../_components/empty-schedule';
import type { DayGroup as DayGroupType } from '../_types/schedule.types';

interface ScheduleListWidgetProps {
  initialBookings: Booking[];
}

const emptySubscribe = () => () => {};
const getClientToday = () => format(new Date(), 'yyyy-MM-dd');
const getServerToday = () => null;

export function ScheduleListWidget({ initialBookings }: ScheduleListWidgetProps) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [isCreating, setIsCreating] = useState(false);
  const today = useSyncExternalStore(emptySubscribe, getClientToday, getServerToday);

  // Группировка подтвержденных записей по дням
  const dayGroups = useMemo<DayGroupType[]>(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const map = new Map<string, Booking[]>();

    for (const booking of confirmed) {
      const existing = map.get(booking.bookingDate) ?? [];
      existing.push(booking);
      map.set(booking.bookingDate, existing);
    }

    const sortedDates = Array.from(map.keys()).sort();

    return sortedDates.map((date) => {
      const parsedDate = parseISO(date);
      const items = (map.get(date) ?? []).sort((a, b) => a.startMinutes - b.startMinutes);

      return {
        date,
        dateLabel: format(parsedDate, 'd MMMM yyyy', { locale: ru }),
        weekdayLabel: format(parsedDate, 'EEEE', { locale: ru }),
        isToday: Boolean(today && date === today),
        bookings: items,
      };
    });
  }, [bookings, today]);

  async function handleCancel(id: string) {
    try {
      const result = await cancelBookingAction({ id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setBookings((prev) => prev.filter((b) => b.id !== id));
      toast.success('Запись успешно отменена');
    } catch {
      toast.error('Произошла непредвиденная ошибка при отмене');
    }
  }

  function handleEdit(booking: Booking) {
    toast.info(`Редактирование записи ${booking.bookingCode} (демо-режим)`);
  }

  async function handleQuickCreate() {
    setIsCreating(true);
    try {
      // Демонстрационный вызов заглушки Server Action с валидацией
      const result = await createBookingAction({
        clientName: 'Новый Клиент',
        clientPhone: '+7 (999) 700-00-00',
        clientComment: 'Запись создана через Server Action',
        bookingDate: format(new Date(), 'yyyy-MM-dd'),
        startMinutes: 840, // 14:00
        serviceTitle: 'Мужская стрижка',
        durationMinutes: 60,
        price: 2500,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setBookings((prev) => [...prev, result.data]);
      toast.success(`Создана запись ${result.data.bookingCode}`);
    } catch {
      toast.error('Ошибка при создании записи');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-muted-foreground">
            Всего записей: {dayGroups.reduce((acc, g) => acc + g.bookings.length, 0)}
          </h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleQuickCreate}
          disabled={isCreating}
          className="gap-1.5"
        >
          <Plus className="size-4" />
          <span>Быстрая запись</span>
        </Button>
      </div>

      {dayGroups.length === 0 ? (
        <EmptySchedule />
      ) : (
        <div className="space-y-6">
          {dayGroups.map((group) => (
            <DayGroup
              key={group.date}
              group={group}
              onEdit={handleEdit}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
