import { Clock, MapPin, MoreHorizontal, Phone, User } from 'lucide-react';
import type { Booking } from '@/shared/types/entity/booking.type';
import { formatMinutesToTime } from '@/shared/db/mock-data';
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';

interface BookingCardProps {
  booking: Booking;
  onEdit?: (booking: Booking) => void;
  onCancel?: (id: string) => void;
}

export function BookingCard({ booking, onEdit, onCancel }: BookingCardProps) {
  const startTime = formatMinutesToTime(booking.startMinutes);
  const endTime = formatMinutesToTime(booking.endMinutes);
  const servicesList = booking.servicesSnapshot.map((s) => s.title).join(', ');

  return (
    <article className="rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            {startTime} – {endTime}
          </span>
          <span className="text-xs text-muted-foreground">({booking.totalDurationMinutes} мин)</span>
          <Badge variant="secondary" className="text-xs font-normal">
            Подтверждено
          </Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Действия для записи ${booking.bookingCode}`}
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit?.(booking)}>
              Редактировать
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              className="text-destructive focus:text-destructive"
              onClick={() => onCancel?.(booking.id)}
            >
              Отменить запись
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <User className="size-4 text-muted-foreground shrink-0" aria-hidden="true" />
            <span>{booking.clientName}</span>
          </div>
          <span className="text-sm font-semibold text-foreground">
            {booking.totalPrice} ₽
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="size-3.5 shrink-0" aria-hidden="true" />
          <a
            href={`tel:${booking.clientPhone}`}
            className="hover:text-foreground hover:underline transition-colors"
          >
            {booking.clientPhone}
          </a>
        </div>

        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Услуги:</span> {servicesList}
        </p>

        {booking.clientComment && (
          <p className="rounded-md bg-muted/50 p-2 text-xs text-muted-foreground italic">
            «{booking.clientComment}»
          </p>
        )}

        <div className="flex items-center gap-1 text-[11px] text-muted-foreground pt-1">
          <MapPin className="size-3 shrink-0" aria-hidden="true" />
          <span>{booking.locationTitleSnapshot}</span>
        </div>
      </div>
    </article>
  );
}
