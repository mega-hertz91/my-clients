'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Booking } from '@/shared/types/entity/booking.type';
import { BookingCard } from '@/shared/components';
import { approveRequestAction, rejectRequestAction } from '../_actions/request.actions';
import { RequestStatusFilter } from '../_components/request-status-filter';
import { EmptyRequests } from '../_components/empty-requests';
import type { RequestFilter, RequestStats } from '../_types/request.types';

interface RequestsListWidgetProps {
  initialRequests: Booking[];
}

export function RequestsListWidget({ initialRequests }: RequestsListWidgetProps) {
  const [requests, setRequests] = useState<Booking[]>(initialRequests);
  const [currentFilter, setCurrentFilter] = useState<RequestFilter>('all');

  const stats = useMemo<RequestStats>(() => {
    return {
      all: requests.length,
      pending: requests.filter((r) => r.status === 'pending').length,
      confirmed: requests.filter((r) => r.status === 'confirmed').length,
      cancelled: requests.filter((r) => r.status === 'cancelled').length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    let result = requests;
    if (currentFilter !== 'all') {
      result = requests.filter((r) => r.status === currentFilter);
    }

    return [...result].sort((a, b) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
      return bTime - aTime;
    });
  }, [requests, currentFilter]);

  async function handleApprove(id: string) {
    try {
      const result = await approveRequestAction({ id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setRequests((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'confirmed' } : item))
      );
      toast.success(`Заявка ${result.data.bookingCode} подтверждена`);
    } catch {
      toast.error('Произошла ошибка при подтверждении заявки');
    }
  }

  async function handleReject(id: string) {
    try {
      const result = await rejectRequestAction({ id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setRequests((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item))
      );
      toast.success(`Заявка ${result.data.bookingCode} отклонена`);
    } catch {
      toast.error('Произошла ошибка при отклонении заявки');
    }
  }

  return (
    <div className="space-y-6">
      <RequestStatusFilter
        currentFilter={currentFilter}
        stats={stats}
        onFilterChange={setCurrentFilter}
      />

      {filteredRequests.length === 0 ? (
        <EmptyRequests
          filterLabel={
            currentFilter === 'pending'
              ? 'Ожидают'
              : currentFilter === 'confirmed'
                ? 'Подтверждены'
                : currentFilter === 'cancelled'
                  ? 'Отклонены'
                  : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((booking) => (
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
