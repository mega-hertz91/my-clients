'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { createPublicBookingAction, getAvailableSlotsAction } from '../_actions';
import {
  BookingActionBar, BookingConfirmation, BookingStepHeader, ClientBookingDrawer,
  DateTimePicker, LocationCard, MasterHeader, ServiceSelector,
  type BookingStep, type ClientFormValues,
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
  const [step, setStep] = useState<BookingStep>('services');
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

  const totals = useMemo(() => calcSelectedServicesTotals(services, selectedServiceIds), [services, selectedServiceIds]);
  const canQuerySlots = Boolean(step === 'datetime' && selectedDate && locationId && totals.count > 0);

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
    if (!canQuerySlots || !selectedDate) return;
    let cancelled = false;
    loadSlots(selectedDate, locationId, selectedServiceIds, () => cancelled);
    return () => { cancelled = true; };
  }, [canQuerySlots, selectedDate, locationId, selectedServiceIds, loadSlots]);

  const handleToggleService = (id: string) => {
    setSelectedSlot(null);
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleLoadFailure = (error: string, errors?: Record<string, string[]>) => {
    if (errors && Object.keys(errors).length > 0) {
      setFieldErrors(errors); toast.error(error); return;
    }
    toast.error(error); setIsDrawerOpen(false); setSelectedSlot(null);
    if (selectedDate) loadSlots(selectedDate, locationId, selectedServiceIds);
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
      if (!result.success) { handleLoadFailure(result.error, result.fieldErrors); return; }
      setIsDrawerOpen(false); setConfirmation(result.data);
      toast.success(`Заявка ${result.data.bookingCode} отправлена`);
    });
  };

  const handleBookAnother = () => {
    setConfirmation(null); setStep('services'); setSelectedSlot(null);
    setClientValues(EMPTY_CLIENT); setFieldErrors({});
  };

  if (confirmation) {
    return (
      <div className="flex h-full flex-col">
        <MasterHeader master={master} />
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
          <BookingConfirmation confirmation={confirmation} onBookAnother={handleBookAnother} />
        </div>
      </div>
    );
  }

  const dateTimeLabel = formatBookingSummary(selectedDate, selectedSlot, undefined, totals.totalDurationMinutes);
  const summaryText = formatBookingSummary(selectedDate, selectedSlot, selectedLocation?.title, totals.totalDurationMinutes);
  const totalSummary = `${totals.totalPrice} ₽ · ${totals.totalDurationMinutes} мин`;
  const isServicesStep = step === 'services';

  return (
    <div className="flex h-full flex-col">
      <MasterHeader master={master} />
      <BookingStepHeader step={step} selectedSummary={totalSummary} onBack={() => setStep('services')} />
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">
        {isServicesStep ? (
          <>
            <LocationCard locations={locations} selectedLocationId={locationId} onSelectLocation={(id) => { setLocationId(id); setSelectedSlot(null); }} />
            <ServiceSelector services={services} selectedIds={selectedServiceIds} onToggleService={handleToggleService} />
          </>
        ) : (
          <DateTimePicker
            dateOptions={dateOptions} selectedDate={selectedDate} slots={canQuerySlots ? slots : []}
            selectedSlot={selectedSlot} hasSelectedServices={totals.count > 0} isLoadingSlots={canQuerySlots && isLoadingSlots}
            onSelectDate={(d) => { setSelectedDate(d); setSelectedSlot(null); }} onSelectSlot={setSelectedSlot}
          />
        )}
      </div>
      <BookingActionBar
        selectedCount={totals.count} selectedTitles={totals.titles}
        totalPrice={totals.totalPrice} totalDurationMinutes={totals.totalDurationMinutes}
        locationTitle={selectedLocation?.title} dateTimeLabel={dateTimeLabel}
        hintText={isServicesStep ? (totals.count > 0 ? 'Перейдите к выбору даты и времени' : 'Отметьте минимум одну услугу') : 'Выберите дату и свободное время'}
        actionLabel={isServicesStep ? 'Выбрать дату и время' : 'Записаться'}
        disabled={isServicesStep ? totals.count === 0 : !canQuerySlots || selectedSlot === null}
        onAction={() => (isServicesStep ? setStep('datetime') : (setFieldErrors({}), setIsDrawerOpen(true)))}
      />
      <ClientBookingDrawer
        open={isDrawerOpen} summaryText={summaryText} totalSummary={totalSummary}
        values={clientValues} fieldErrors={fieldErrors} isSubmitting={isSubmitting}
        onOpenChange={setIsDrawerOpen} onValuesChange={(patch) => setClientValues((prev) => ({ ...prev, ...patch }))}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
