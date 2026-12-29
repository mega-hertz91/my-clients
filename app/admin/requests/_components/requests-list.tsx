'use client';

import type { Booking } from '@/shared/types';
import { EmptyRequests } from './empty-requests';
import { RequestRow } from './request-row';

interface RequestsListProps {
  items: Booking[];
  onSelect: (booking: Booking) => void;
  onRequestReject: (booking: Booking) => void;
}

export const RequestsList = ({
  items,
  onSelect,
  onRequestReject,
}: RequestsListProps) => {
  if (items.length === 0) {
    return <EmptyRequests />;
  }

  return (
    <div className="space-y-2.5">
      <p className="text-xs text-muted-foreground">
        Нажмите на заявку для деталей · свайп вправо для отклонения
      </p>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {items.map((booking) => (
          <RequestRow
            key={booking.id}
            booking={booking}
            onSelect={onSelect}
            onRequestReject={onRequestReject}
          />
        ))}
      </div>
    </div>
  );
};
