'use client';

import { Form } from '@/shared/components/form';
import type { ActionFormState } from '@/shared/types';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui';
import {
  editBookingFormConfig,
  formatMinutesToHHMM,
  type EditBookingVisibleInput,
  type ScheduleBooking,
} from '../_types/schedule.types';
import { BookingQuickView } from './booking-quick-view';

export type BookingDrawerMode = 'view' | 'edit' | null;

interface BookingDrawerProps {
  mode: BookingDrawerMode;
  booking: ScheduleBooking | null;
  onClose: () => void;
  onSwitchToEdit: () => void;
  onCancelBooking: (id: string) => void;
  onSubmitEdit: (
    prevState: ActionFormState<EditBookingVisibleInput>,
    formData: FormData
  ) => Promise<ActionFormState<EditBookingVisibleInput>>;
}

export function BookingDrawer({
  mode,
  booking,
  onClose,
  onSwitchToEdit,
  onCancelBooking,
  onSubmitEdit,
}: BookingDrawerProps) {
  return (
    <Drawer
      open={mode !== null && booking !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {mode === 'edit' ? 'Редактирование записи' : 'Детали записи'}
          </DrawerTitle>
          {booking && (
            <DrawerDescription>
              {booking.clientName} · {booking.bookingCode}
            </DrawerDescription>
          )}
        </DrawerHeader>

        <DrawerBody>
          {booking && mode === 'view' && <BookingQuickView booking={booking} />}

          {booking && mode === 'edit' && (
            <Form
              key={booking.id}
              schema={editBookingFormConfig}
              defaultValues={{
                bookingDate: booking.bookingDate,
                startTime: formatMinutesToHHMM(booking.startMinutes),
                clientName: booking.clientName,
                clientPhone: booking.clientPhone,
                clientComment: booking.clientComment ?? '',
              }}
              action={onSubmitEdit}
            />
          )}
        </DrawerBody>

        {booking && mode === 'view' && (
          <DrawerFooter className="flex justify-between gap-2 pb-10">
            <Button
              type="button"
              variant="outline"
              className="w-6/12 text-destructive hover:text-destructive"
              onClick={() => onCancelBooking(booking.id)}
            >
              Отменить запись
            </Button>
            <Button
              type="button"
              variant="default"
              onClick={onSwitchToEdit}
              className="w-6/12"
            >
              Редактировать
            </Button>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
