'use client';

import type { Booking } from '@/shared/types';
import { BookingCard } from '@/shared/components';
import { EmptyRequests } from './empty-requests';

interface RequestsListProps {
  items: Booking[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const RequestsList = ({
  items,
  onApprove,
  onReject,
}: RequestsListProps) => {
  return (
    <div className="space-y-6">
      {items.length === 0 ? (
        <EmptyRequests />
      ) : (
        <div className="space-y-3">
          {items.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              showDate
              showCreatedAt
              onApprove={onApprove}
              onReject={onReject}
            />
          ))}
        </div>
      )}
    </div>
  );
};
