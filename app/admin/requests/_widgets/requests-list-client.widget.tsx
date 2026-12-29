'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/shared/components/confirm-action-dialog';
import { formatMinutesToTime } from '@/shared/lib/utils';
import type { Booking } from '@/shared/types';
import { confirmBooking, rejectBooking } from '../../_actions';
import { RequestDrawer, RequestsList } from '../_components';

interface RequestsListClientWidgetProps {
  items: Booking[];
}

export function RequestsListClientWidget({
  items,
}: RequestsListClientWidgetProps) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [confirmRejectBooking, setConfirmRejectBooking] = useState<Booking | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleApprove(booking: Booking) {
    startTransition(async () => {
      const result = await confirmBooking(booking.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setSelectedBooking(null);
      toast.success(`Заявка ${result.data.bookingCode} подтверждена`);
    });
  }

  function handleConfirmReject() {
    if (!confirmRejectBooking) return;
    const target = confirmRejectBooking;
    startTransition(async () => {
      const result = await rejectBooking(target.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      if (selectedBooking?.id === target.id) setSelectedBooking(null);
      setConfirmRejectBooking(null);
      toast.success(`Заявка ${result.data.bookingCode} отклонена`);
    });
  }

  return (
    <>
      <RequestsList
        items={items}
        onSelect={setSelectedBooking}
        onRequestReject={setConfirmRejectBooking}
      />

      <RequestDrawer
        booking={selectedBooking}
        isPending={isPending}
        onClose={() => setSelectedBooking(null)}
        onApprove={handleApprove}
        onRequestReject={setConfirmRejectBooking}
      />

      <ConfirmActionDialog
        open={confirmRejectBooking !== null}
        title="Отклонить заявку?"
        description={
          confirmRejectBooking
            ? `${confirmRejectBooking.clientName} · ${confirmRejectBooking.bookingDate} в ${formatMinutesToTime(confirmRejectBooking.startMinutes)}.`
            : ''
        }
        confirmLabel="Отклонить"
        isPending={isPending}
        onOpenChange={(open) => {
          if (!open) setConfirmRejectBooking(null);
        }}
        onConfirm={handleConfirmReject}
      />
    </>
  );
}
