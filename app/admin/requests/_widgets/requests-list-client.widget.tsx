'use client';

import { toast } from 'sonner';
import type { Booking } from '@/shared/types';
import { confirmBooking, rejectBooking } from '../../_actions';
import { RequestsList } from '../_components';

interface RequestsListClientWidgetProps {
  items: Booking[];
}

export function RequestsListClientWidget({
  items,
}: RequestsListClientWidgetProps) {
  async function handleApprove(id: string) {
    try {
      const result = await confirmBooking(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(`Заявка ${result.data.bookingCode} подтверждена`);
    } catch {
      toast.error('Произошла ошибка при подтверждении заявки');
    }
  }

  async function handleReject(id: string) {
    try {
      const result = await rejectBooking(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(`Заявка ${result.data.bookingCode} отклонена`);
    } catch {
      toast.error('Произошла ошибка при отклонении заявки');
    }
  }

  return (
    <RequestsList
      items={items}
      onApprove={handleApprove}
      onReject={handleReject}
    />
  );
}
