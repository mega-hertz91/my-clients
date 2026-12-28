'use client';

import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import {
  Calendar,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Scissors,
  User,
} from 'lucide-react';
import { Badge } from '@/shared/ui';
import { formatMinutesToHHMM, type ScheduleBooking } from '../_types/schedule.types';

interface BookingQuickViewProps {
  booking: ScheduleBooking;
}

const STATUS_LABELS: Record<ScheduleBooking['status'], string> = {
  pending: 'Ожидает',
  confirmed: 'Подтверждено',
  completed: 'Завершено',
  cancelled: 'Отменено',
  no_show: 'Неявка',
};

function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE, d MMMM yyyy', { locale: ru });
  } catch {
    return dateStr;
  }
}

export function BookingQuickView({ booking }: BookingQuickViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Код: {booking.bookingCode}
        </span>
        <Badge variant="default">{STATUS_LABELS[booking.status]}</Badge>
      </div>

      <div className="space-y-2.5 rounded-lg border border-border bg-card p-3.5">
        <div className="flex items-center gap-2.5 text-sm">
          <Calendar className="size-4 shrink-0 text-muted-foreground" />
          <span className="font-medium text-foreground capitalize">
            {formatDate(booking.bookingDate)}
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-sm">
          <Clock className="size-4 shrink-0 text-muted-foreground" />
          <span className="text-foreground tabular-nums">
            {formatMinutesToHHMM(booking.startMinutes)} —{' '}
            {formatMinutesToHHMM(booking.endMinutes)} ({booking.totalDurationMinutes} мин)
          </span>
        </div>
        <div className="flex items-start gap-2.5 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <div className="font-medium text-foreground">
              {booking.locationTitleSnapshot}
            </div>
            <div className="text-xs text-muted-foreground">
              {booking.locationAddressSnapshot}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-card p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
          <Scissors className="size-3.5" />
          Услуги
        </div>
        <ul className="divide-y divide-border">
          {booking.servicesSnapshot.map((service) => (
            <li
              key={service.id}
              className="flex items-center justify-between gap-2 py-2 text-sm first:pt-1 last:pb-0"
            >
              <div className="min-w-0">
                <div className="truncate font-medium text-foreground">
                  {service.title}
                </div>
                <div className="text-xs text-muted-foreground">
                  {service.durationMinutes} мин
                </div>
              </div>
              <span className="shrink-0 font-medium text-foreground tabular-nums">
                {service.price} ₽
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border pt-2.5 text-sm font-semibold text-foreground">
          <span>Итого</span>
          <span className="tabular-nums">{booking.totalPrice} ₽</span>
        </div>
      </div>

      <div className="space-y-2.5 rounded-lg border border-border bg-card p-3.5">
        <div className="flex items-center gap-2.5 text-sm">
          <User className="size-4 shrink-0 text-muted-foreground" />
          <span className="font-medium text-foreground">{booking.clientName}</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm">
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <a
            href={`tel:${booking.clientPhone}`}
            className="text-foreground underline-offset-4 hover:underline"
          >
            {booking.clientPhone}
          </a>
        </div>
        {booking.clientEmail && (
          <div className="flex items-center gap-2.5 text-sm">
            <Mail className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate text-foreground">{booking.clientEmail}</span>
          </div>
        )}
        {booking.clientComment && (
          <div className="flex items-start gap-2.5 text-sm">
            <MessageSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <p className="text-muted-foreground">{booking.clientComment}</p>
          </div>
        )}
      </div>
    </div>
  );
}
