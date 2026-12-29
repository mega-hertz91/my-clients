'use client';

import { Check } from 'lucide-react';
import { cn, formatMinutesToTime } from '@/shared/lib/utils';
import { getWeekdayColorClasses } from '@/shared/lib/weekday-colors';
import type { BookingDateOption } from '@/shared/lib/slots';
import { Field, FieldError, FieldLabel, Input, Skeleton, Textarea } from '@/shared/ui';
import type { QuickBookingContext } from '../_types/schedule.types';

export interface QuickBookingFormValues {
  locationId: string;
  serviceIds: string[];
  bookingDate: string | null;
  startMinutes: number | null;
  clientName: string;
  clientPhone: string;
  clientComment: string;
}

interface QuickBookingFieldsProps {
  context: QuickBookingContext;
  dateOptions: BookingDateOption[];
  slots: number[];
  isLoadingSlots: boolean;
  values: QuickBookingFormValues;
  fieldErrors: Record<string, string[]>;
  onChange: (patch: Partial<QuickBookingFormValues>) => void;
  onToggleService: (id: string) => void;
}

export function QuickBookingFields({
  context, dateOptions, slots, isLoadingSlots, values, fieldErrors, onChange, onToggleService,
}: QuickBookingFieldsProps) {
  return (
    <div className="space-y-4">
      {context.locations.length > 1 && (
        <div className="space-y-1.5">
          <FieldLabel>Локация</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {context.locations.map((loc) => (
              <button
                key={loc.id} type="button"
                onClick={() => onChange({ locationId: loc.id, startMinutes: null })}
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                  values.locationId === loc.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'
                )}
              >
                {loc.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <FieldLabel>Услуги</FieldLabel>
        <div className="space-y-1.5">
          {context.services.map((srv) => {
            const active = values.serviceIds.includes(srv.id);
            return (
              <button
                key={srv.id} type="button" onClick={() => onToggleService(srv.id)}
                className={cn('flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors', active ? 'border-primary bg-primary/5' : 'border-border bg-card')}
              >
                <span className="flex items-center gap-2 font-medium text-foreground">
                  <span className={cn('flex size-4 items-center justify-center rounded border', active ? 'border-primary bg-primary text-primary-foreground' : 'border-border')}>
                    {active && <Check className="size-3" />}
                  </span>
                  {srv.title}
                </span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{srv.durationMinutes} м · {srv.price} ₽</span>
              </button>
            );
          })}
        </div>
        {fieldErrors.serviceIds && <FieldError>{fieldErrors.serviceIds[0]}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <FieldLabel>Дата</FieldLabel>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {dateOptions.map((opt) => {
            const selected = values.bookingDate === opt.dateIso;
            const color = getWeekdayColorClasses(opt.dayOfWeek);
            return (
              <button
                key={opt.dateIso} type="button" disabled={opt.isDisabled}
                onClick={() => onChange({ bookingDate: opt.dateIso, startMinutes: null })}
                className={cn('flex min-w-13 shrink-0 flex-col items-center rounded-lg border px-1.5 py-1.5 text-center text-xs transition-colors', opt.isDisabled && 'cursor-not-allowed opacity-40', selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}
              >
                <span className={cn('text-[11px] font-semibold uppercase', !selected && color.text)}>{opt.weekdayShort}</span>
                <span className="text-sm font-semibold tabular-nums">{opt.dayNumber}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <FieldLabel>Свободное время</FieldLabel>
        {isLoadingSlots ? (
          <div className="grid grid-cols-4 gap-1.5"><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /></div>
        ) : slots.length === 0 ? (
          <p className="text-xs text-muted-foreground">Нет свободных слотов на выбранную дату</p>
        ) : (
          <div className="grid grid-cols-4 gap-1.5">
            {slots.map((m) => (
              <button
                key={m} type="button"
                onClick={() => onChange({ startMinutes: m })}
                className={cn(
                  'rounded-lg border py-1.5 text-xs font-medium tabular-nums transition-colors',
                  values.startMinutes === m ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'
                )}
              >
                {formatMinutesToTime(m)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <Field>
          <FieldLabel htmlFor="qb-name">Имя клиента</FieldLabel>
          <Input id="qb-name" value={values.clientName} onChange={(e) => onChange({ clientName: e.target.value })} placeholder="Иван Иванов" required />
          {fieldErrors.clientName && <FieldError>{fieldErrors.clientName[0]}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="qb-phone">Телефон</FieldLabel>
          <Input id="qb-phone" type="tel" value={values.clientPhone} onChange={(e) => onChange({ clientPhone: e.target.value })} placeholder="+7 999 000-11-22" required />
          {fieldErrors.clientPhone && <FieldError>{fieldErrors.clientPhone[0]}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="qb-comment">Комментарий</FieldLabel>
          <Textarea id="qb-comment" value={values.clientComment} onChange={(e) => onChange({ clientComment: e.target.value })} placeholder="Необязательно" />
        </Field>
      </div>
    </div>
  );
}
