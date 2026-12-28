import { Calendar, Clock, MapPin, MoreHorizontal, Phone, User } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Booking, BookingStatus } from '@/shared/types/entity/booking.type';
import { formatMinutesToTime } from '@/shared/lib/utils';
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';

export interface BookingCardProps {
  booking: Booking;
  showDate?: boolean;
  showCreatedAt?: boolean;
  onEdit?: (booking: Booking) => void;
  onCancel?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  customActions?: React.ReactNode;
}

function getStatusBadge(status: BookingStatus) {
  switch (status) {
    case 'confirmed':
      return <Badge variant="secondary" className="text-xs font-normal bg-primary/10 text-primary">Подтверждено</Badge>;
    case 'pending':
      return <Badge variant="secondary" className="text-xs font-normal bg-secondary text-secondary-foreground">Ожидает</Badge>;
    case 'cancelled':
      return <Badge variant="destructive" className="text-xs font-normal">Отклонено</Badge>;
    case 'completed':
      return <Badge variant="secondary" className="text-xs font-normal">Завершено</Badge>;
    case 'no_show':
      return <Badge variant="outline" className="text-xs font-normal">Не явился</Badge>;
    default:
      return <Badge variant="outline" className="text-xs font-normal">{status}</Badge>;
  }
}

export function BookingCard({
  booking,
  showDate = false,
  showCreatedAt = false,
  onEdit,
  onCancel,
  onApprove,
  onReject,
  customActions,
}: BookingCardProps) {
  const startTime = formatMinutesToTime(booking.startMinutes);
  const endTime = formatMinutesToTime(booking.endMinutes);
  const servicesList = booking.servicesSnapshot.map((s) => s.title).join(', ');

  const dateLabel = showDate
    ? format(parseISO(booking.bookingDate), 'd MMMM yyyy (EEEE)', { locale: ru })
    : null;

  const createdAtLabel = showCreatedAt
    ? format(
        booking.createdAt instanceof Date ? booking.createdAt : parseISO(String(booking.createdAt)),
        'dd.MM.yyyy HH:mm'
      )
    : null;

  const hasActions = Boolean(onEdit || onCancel || onApprove || onReject || customActions);

  return (
    <article className="rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
      <div className="flex items-start justify-between gap-3 relative">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
              <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
              {startTime} – {endTime}
            </span>
            <span className="text-xs text-muted-foreground">({booking.totalDurationMinutes} мин)</span>
            {getStatusBadge(booking.status)}
          </div>
          {dateLabel && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{dateLabel}</span>
            </div>
          )}
        </div>

        {hasActions && (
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
              {onApprove && booking.status !== 'confirmed' && (
                <DropdownMenuItem onClick={() => onApprove(booking.id)}>
                  Подтвердить заявку
                </DropdownMenuItem>
              )}
              {onReject && booking.status !== 'cancelled' && (
                <DropdownMenuItem
                  variant="destructive"
                  className="text-destructive focus:text-destructive"
                  onClick={() => onReject(booking.id)}
                >
                  Отклонить заявку
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(booking)}>
                  Редактировать
                </DropdownMenuItem>
              )}
              {onCancel && booking.status !== 'cancelled' && (
                <DropdownMenuItem
                  variant="destructive"
                  className="text-destructive focus:text-destructive"
                  onClick={() => onCancel(booking.id)}
                >
                  Отменить запись
                </DropdownMenuItem>
              )}
              {customActions}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="space-y-1.5 border-t border-border pt-3">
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

        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1 truncate">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{booking.locationTitleSnapshot}</span>
          </div>
          {createdAtLabel && (
            <span className="shrink-0 text-muted-foreground/80">
              Создана: {createdAtLabel}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
