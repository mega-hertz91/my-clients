'use client';

import { Calendar, CheckCircle2, Clock, MapPin, User } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { formatMinutesToTime } from '@/shared/lib/utils';
import { Badge, Button, Separator } from '@/shared/ui';
import type { PublicBookingConfirmation } from '../_types';

interface BookingConfirmationProps {
  confirmation: PublicBookingConfirmation;
  onBookAnother: () => void;
}

export function BookingConfirmation({
  confirmation,
  onBookAnother,
}: BookingConfirmationProps) {
  const dateLabel = format(
    parseISO(confirmation.bookingDate),
    'd MMMM yyyy (EEEE)',
    { locale: ru }
  );
  const timeRange = `${formatMinutesToTime(confirmation.startMinutes)} – ${formatMinutesToTime(confirmation.endMinutes)}`;

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col items-center space-y-2 text-center">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-foreground">Заявка отправлена</h2>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="outline" className="font-mono text-xs">
            {confirmation.bookingCode}
          </Badge>
          <Badge variant="secondary">Ожидает подтверждения</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Слот зарезервирован за вами. Мастер подтвердит заявку в ближайшее время.
        </p>
      </div>

      <Separator />

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2 text-foreground">
          <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{dateLabel}</span>
        </div>
        <div className="flex items-center gap-2 text-foreground">
          <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="tabular-nums">
            {timeRange} ({confirmation.totalDurationMinutes} мин) · {confirmation.locationTimezone}
          </span>
        </div>
        <div className="flex items-center gap-2 text-foreground">
          <User className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{confirmation.masterName}</span>
        </div>
        <div className="flex items-start gap-2 text-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="font-medium">{confirmation.locationTitle}</p>
            <p className="text-xs text-muted-foreground">{confirmation.locationAddress}</p>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-1.5">
        {confirmation.services.map((service) => (
          <div
            key={service.id}
            className="flex items-center justify-between text-xs text-muted-foreground"
          >
            <span>
              {service.title} ({service.durationMinutes} мин)
            </span>
            <span className="tabular-nums">{service.price} ₽</span>
          </div>
        ))}
        <div className="flex items-center justify-between pt-1 text-sm font-semibold text-foreground">
          <span>Итого</span>
          <span className="tabular-nums">{confirmation.totalPrice} ₽</span>
        </div>
      </div>

      <Button
        type="button"
        variant="default"
        size="lg"
        className="w-full"
        onClick={onBookAnother}
      >
        Записаться ещё раз
      </Button>
    </section>
  );
}
