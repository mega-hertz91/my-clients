'use client';

import { toast } from 'sonner';
import type { Booking } from '@/shared/types/entity/booking.type';
import { BookingCard } from '@/shared/components';
import { EmptyRequests } from './empty-requests';

interface RequestsListWidgetProps {
  items: Booking[];
  approveRequestAction: (id: string) => Promise<Booking | null>;
  rejectRequestAction: (id: string) => Promise<Booking | null>;
}

export const  RequestsList = ({ items, approveRequestAction, rejectRequestAction }: RequestsListWidgetProps) => {
  async function handleApprove(id: string) {
    try {
      const booking = await approveRequestAction(id);
      if (!booking) {
        toast.error('Произошла ошибка при подтверждении заявки');
        return;
      }

      toast.success(`Заявка ${booking.bookingCode} подтверждена`);
    } catch {
      toast.error('Произошла ошибка при подтверждении заявки');
    }
  }

  async function handleReject(id: string) {
    try {
      const booking = await rejectRequestAction(id);
      if (!booking) {
        toast.error('Произошла ошибка при отклонении заявки');
        return;
      }

      toast.success(`Заявка ${booking.bookingCode} отклонена`);
    } catch {
      toast.error('Произошла ошибка при отклонении заявки');
    }
  }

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
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
