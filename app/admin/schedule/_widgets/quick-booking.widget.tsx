'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { buildDateOptions } from '@/shared/lib/slots';
import {
  Button, Drawer, DrawerBody, DrawerClose, DrawerContent,
  DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle,
} from '@/shared/ui';
import { createQuickBookingAction, getAdminAvailableSlotsAction } from '../_actions/quick-booking.actions';
import { QuickBookingFields, type QuickBookingFormValues } from '../_components';
import type { QuickBookingContext, ScheduleBooking } from '../_types/schedule.types';

interface QuickBookingDrawerProps {
  open: boolean;
  context: QuickBookingContext | null;
  onOpenChange: (open: boolean) => void;
  onCreated: (booking: ScheduleBooking) => void;
}

function makeInitialValues(context: QuickBookingContext | null): QuickBookingFormValues {
  return {
    locationId: context?.locations[0]?.id ?? '',
    serviceIds: context?.services[0] ? [context.services[0].id] : [],
    bookingDate: null,
    startMinutes: null,
    clientName: '',
    clientPhone: '',
    clientComment: '',
  };
}

export function QuickBookingDrawer({ open, context, onOpenChange, onCreated }: QuickBookingDrawerProps) {
  const [values, setValues] = useState<QuickBookingFormValues>(() => makeInitialValues(context));
  const [slots, setSlots] = useState<number[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isLoadingSlots, startSlotsTransition] = useTransition();
  const [isSubmitting, startSubmitTransition] = useTransition();

  const selectedLocation = useMemo(
    () => context?.locations.find((l) => l.id === values.locationId) ?? context?.locations[0],
    [context, values.locationId]
  );
  const dateOptions = useMemo(
    () => (context && selectedLocation ? buildDateOptions(selectedLocation.timezone, context.schedule, context.timeOffs) : []),
    [context, selectedLocation]
  );
  const activeDate = values.bookingDate ?? dateOptions.find((d) => !d.isDisabled)?.dateIso ?? null;
  const activeLocationId = values.locationId || (context?.locations[0]?.id ?? '');

  useEffect(() => {
    if (!open || !activeDate || !activeLocationId || values.serviceIds.length === 0) return;
    let cancelled = false;
    startSlotsTransition(async () => {
      const res = await getAdminAvailableSlotsAction({
        locationId: activeLocationId, serviceIds: values.serviceIds, bookingDate: activeDate,
      });
      if (!cancelled) setSlots(res.success ? res.data : []);
    });
    return () => { cancelled = true; };
  }, [open, activeDate, activeLocationId, values.serviceIds]);

  const handleToggleService = (id: string) => {
    setValues((prev) => ({
      ...prev,
      startMinutes: null,
      serviceIds: prev.serviceIds.includes(id) ? prev.serviceIds.filter((s) => s !== id) : [...prev.serviceIds, id],
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeDate || values.startMinutes === null || !activeLocationId) return;
    setFieldErrors({});
    startSubmitTransition(async () => {
      const res = await createQuickBookingAction({
        locationId: activeLocationId, serviceIds: values.serviceIds, bookingDate: activeDate,
        startMinutes: values.startMinutes, clientName: values.clientName,
        clientPhone: values.clientPhone, clientComment: values.clientComment,
      });
      if (!res.success) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(`Запись ${res.data.bookingCode} создана`);
      onCreated(res.data);
      setValues(makeInitialValues(context));
      onOpenChange(false);
    });
  };

  const unavailable = !context || context.locations.length === 0 || context.services.length === 0;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Быстрая запись</DrawerTitle>
          <DrawerDescription>Запись сразу создаётся со статусом «Подтверждена».</DrawerDescription>
        </DrawerHeader>
        {unavailable ? (
          <DrawerBody>
            <p className="text-sm text-muted-foreground">Для быстрой записи нужна минимум одна активная локация и услуга.</p>
          </DrawerBody>
        ) : (
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <DrawerBody>
              <QuickBookingFields
                context={context} dateOptions={dateOptions} slots={slots} isLoadingSlots={isLoadingSlots}
                values={{ ...values, locationId: activeLocationId, bookingDate: activeDate }}
                fieldErrors={fieldErrors}
                onChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
                onToggleService={handleToggleService}
              />
            </DrawerBody>
            <DrawerFooter className="grid grid-cols-2 gap-2">
              <DrawerClose render={<Button type="button" variant="outline" size="lg" className="w-full">Отмена</Button>} />
              <Button
                type="submit" variant="default" size="lg" className="w-full"
                disabled={isSubmitting || values.startMinutes === null || values.serviceIds.length === 0}
              >
                {isSubmitting ? 'Создание…' : 'Создать запись'}
              </Button>
            </DrawerFooter>
          </form>
        )}
      </DrawerContent>
    </Drawer>
  );
}
