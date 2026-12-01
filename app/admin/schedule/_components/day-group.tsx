import { Calendar } from 'lucide-react';
import type { Booking } from '@/shared/types/entity/booking.type';
import type { DayGroup as DayGroupType } from '../_types/schedule.types';
import { BookingCard } from './booking-card';
import { Badge } from '@/shared/ui';

interface DayGroupProps {
  group: DayGroupType;
  onEdit?: (booking: Booking) => void;
  onCancel?: (id: string) => void;
}

export function DayGroup({ group, onEdit, onCancel }: DayGroupProps) {
  return (
    <section className="space-y-3" aria-labelledby={`day-heading-${group.date}`}>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <Calendar className="size-4 text-muted-foreground" aria-hidden="true" />
          <h2
            id={`day-heading-${group.date}`}
            className="text-base font-semibold text-foreground capitalize"
          >
            {group.weekdayLabel}, {group.dateLabel}
          </h2>
          {group.isToday && (
            <Badge variant="default" className="text-xs">
              Сегодня
            </Badge>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {group.bookings.length}{' '}
          {group.bookings.length === 1
            ? 'запись'
            : group.bookings.length >= 2 && group.bookings.length <= 4
              ? 'записи'
              : 'записей'}
        </span>
      </div>

      <div className="space-y-3">
        {group.bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            onEdit={onEdit}
            onCancel={onCancel}
          />
        ))}
      </div>
    </section>
  );
}
