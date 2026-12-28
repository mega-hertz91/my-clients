'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { createPublicBookingAction, getAvailableSlotsAction } from '../_actions';
import {
  BookingActionBar, BookingConfirmation, ClientBookingDrawer,
  DateTimePicker, LocationCard, ServiceSelector, type ClientFormValues,
} from '../_components';
import {
  buildDateOptions, calcSelectedServicesTotals, formatBookingSummary,
  type PublicBookingConfirmation, type PublicMasterPageData,
} from '../_types';

interface BookingFlowWidgetProps {
  data: PublicMasterPageData;
}

const EMPTY_CLIENT: ClientFormValues = { clientName: '', clientPhone: '', clientEmail: '', clientComment: '' };

export function BookingFlowWidget({ data }: BookingFlowWidgetProps) {
  const { master, locations, services, timeOffs } = data;
  const [locationId, setLocationId] = useState<string>(locations[0]?.id ?? '');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() => (services[0] ? [services[0].id] : []));
  const selectedLocation = useMemo(() => locations.find((l) => l.id === locationId) ?? locations[0], [locations, locationId]);
  const dateOptions = useMemo(
    () => (selectedLocation ? buildDateOptions(selectedLocation.timezone, master.schedule, timeOffs) : []),
    [selectedLocation, master.schedule, timeOffs]
  );

  const [selectedDate, setSelectedDate] = useState<string | null>(() => dateOptions.find((d) => !d.isDisabled)?.dateIso ?? null);
  const [slots, setSlots] = useState<number[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoadingSlots, startSlotsTransition] = useTransition();
  const [clientValues, setClientValues] = useState<ClientFormValues>(EMPTY_CLIENT);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [confirmation, setConfirmation] = useState<PublicBookingConfirmation | null>(null);
  const [isSubmitting, startSubmitTransition] = useTransition();

  const { count: selectedCount, totalDurationMinutes: totalDuration, totalPrice } = useMemo(
    () => calcSelectedServicesTotals(services, selectedServiceIds),
    [services, selectedServiceIds]
  );
  const canQuerySlots = Boolean(selectedDate && locationId && selectedCount > 0);

  const loadSlots = useCallback(
    (dateIso: string, locId: string, srvIds: string[], isCancelled?: () => boolean) => {
      startSlotsTransition(async () => {
        const result = await getAvailableSlotsAction({
          masterSlug: master.slug, locationId: locId, serviceIds: srvIds, bookingDate: dateIso,
        });
        if (isCancelled?.()) return;
        if (!result.success) { setSlots([]); toast.error(result.error); return; }
        setSlots(result.data.slots);
      });
    },
    [master.slug]
  );

  useEffect(() => {
    if (!selectedDate || !locationId || selectedServiceIds.length === 0) return;
    let cancelled = false;
    loadSlots(selectedDate, locationId, selectedServiceIds, () => cancelled);
    return () => { cancelled = true; };
  }, [selectedDate, locationId, selectedServiceIds, loadSlots]);

  const handleToggleService = (id: string) => {
    setSelectedSlot(null);
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedDate || selectedSlot === null || !locationId) return;
    setFieldErrors({});

    startSubmitTransition(async () => {
      const result = await createPublicBookingAction({
        masterSlug: master.slug, locationId, serviceIds: selectedServiceIds,
        bookingDate: selectedDate, startMinutes: selectedSlot, ...clientValues,
      });
      if (!result.success) {
        if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
          setFieldErrors(result.fieldErrors);
          toast.error(result.error);
          return;
        }
        toast.error(result.error);
        setIsDrawerOpen(false);
        setSelectedSlot(null);
        loadSlots(selectedDate, locationId, selectedServiceIds);
        return;
      }
      setIsDrawerOpen(false);
      setConfirmation(result.data);
      toast.success(`Заявка ${result.data.bookingCode} отправлена`);
    });
  };

  const handleBookAnother = () => {
    setConfirmation(null); setSelectedSlot(null); setClientValues(EMPTY_CLIENT); setFieldErrors({});
    if (selectedDate) loadSlots(selectedDate, locationId, selectedServiceIds);
  };

  if (confirmation) {
    return <BookingConfirmation confirmation={confirmation} onBookAnother={handleBookAnother} />;
  }

  const summaryText = formatBookingSummary(selectedDate, selectedSlot, selectedLocation?.title);

  return (
    <div className="space-y-6">
      <LocationCard locations={locations} selectedLocationId={locationId} onSelectLocation={(id) => { setLocationId(id); setSelectedSlot(null); }} />
      <ServiceSelector services={services} selectedIds={selectedServiceIds} onToggleService={handleToggleService} />
      <DateTimePicker
        dateOptions={dateOptions}
        selectedDate={selectedDate}
        slots={canQuerySlots ? slots : []}
        selectedSlot={selectedSlot}
        hasSelectedServices={selectedServiceIds.length > 0}
        isLoadingSlots={canQuerySlots && isLoadingSlots}
        onSelectDate={(d) => { setSelectedDate(d); setSelectedSlot(null); }}
        onSelectSlot={setSelectedSlot}
      />
      <BookingActionBar
        selectedCount={selectedCount}
        totalDurationMinutes={totalDuration}
        totalPrice={totalPrice}
        summaryText={summaryText}
        canBook={canQuerySlots && selectedSlot !== null}
        onOpenDrawer={() => { setFieldErrors({}); setIsDrawerOpen(true); }}
      />
      <ClientBookingDrawer
        open={isDrawerOpen}
        summaryText={summaryText}
        totalSummary={`${totalPrice} ₽ · ${totalDuration} мин`}
        values={clientValues}
        fieldErrors={fieldErrors}
        isSubmitting={isSubmitting}
        onOpenChange={setIsDrawerOpen}
        onValuesChange={(patch) => setClientValues((prev) => ({ ...prev, ...patch }))}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
