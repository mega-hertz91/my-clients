'use client';

import { Field, FieldError, FieldLabel, Input } from '@/shared/ui';

export interface TimeOffFormValues {
  isFullDay: boolean;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  reason: string;
}

interface TimeOffFormFieldsProps {
  values: TimeOffFormValues;
  fieldErrors: Record<string, string[]>;
  onValuesChange: (patch: Partial<TimeOffFormValues>) => void;
}

const MODE_ACTIVE =
  'rounded-md bg-background py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors';
const MODE_IDLE =
  'rounded-md py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground';
const TIME_INPUT_CLASS =
  'h-9 w-full min-w-0 appearance-none px-2 py-0 text-center text-sm tabular-nums [&::-webkit-date-and-time-value]:text-center';

export function TimeOffFormFields({
  values,
  fieldErrors,
  onValuesChange,
}: TimeOffFormFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() => onValuesChange({ isFullDay: true })}
          className={values.isFullDay ? MODE_ACTIVE : MODE_IDLE}
        >
          Весь день / период
        </button>
        <button
          type="button"
          onClick={() => onValuesChange({ isFullDay: false })}
          className={!values.isFullDay ? MODE_ACTIVE : MODE_IDLE}
        >
          Часть дня
        </button>
      </div>

      <div className={values.isFullDay ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
        <Field>
          <FieldLabel htmlFor="timeoff-start-date">
            {values.isFullDay ? 'Дата начала' : 'Дата'}
          </FieldLabel>
          <Input
            id="timeoff-start-date"
            type="date"
            value={values.startDate}
            onChange={(e) => {
              const startDate = e.target.value;
              onValuesChange({
                startDate,
                endDate: values.endDate < startDate ? startDate : values.endDate,
              });
            }}
            required
          />
          {fieldErrors.startDate && <FieldError>{fieldErrors.startDate[0]}</FieldError>}
        </Field>

        {values.isFullDay && (
          <Field>
            <FieldLabel htmlFor="timeoff-end-date">Дата окончания</FieldLabel>
            <Input
              id="timeoff-end-date"
              type="date"
              value={values.endDate}
              min={values.startDate}
              onChange={(e) => onValuesChange({ endDate: e.target.value })}
              required
            />
            {fieldErrors.endDate && <FieldError>{fieldErrors.endDate[0]}</FieldError>}
          </Field>
        )}
      </div>

      {!values.isFullDay && (
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="timeoff-start-time">С</FieldLabel>
            <Input
              id="timeoff-start-time"
              type="time"
              value={values.startTime}
              onChange={(e) => onValuesChange({ startTime: e.target.value })}
              className={TIME_INPUT_CLASS}
              required
            />
            {fieldErrors.startMinutes && <FieldError>{fieldErrors.startMinutes[0]}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="timeoff-end-time">До</FieldLabel>
            <Input
              id="timeoff-end-time"
              type="time"
              value={values.endTime}
              onChange={(e) => onValuesChange({ endTime: e.target.value })}
              className={TIME_INPUT_CLASS}
              required
            />
            {fieldErrors.endMinutes && <FieldError>{fieldErrors.endMinutes[0]}</FieldError>}
          </Field>
        </div>
      )}

      <Field>
        <FieldLabel htmlFor="timeoff-reason">Причина (необязательно)</FieldLabel>
        <Input
          id="timeoff-reason"
          type="text"
          maxLength={255}
          placeholder="Например, отпуск или визит к врачу"
          value={values.reason}
          onChange={(e) => onValuesChange({ reason: e.target.value })}
        />
        {fieldErrors.reason && <FieldError>{fieldErrors.reason[0]}</FieldError>}
      </Field>
    </>
  );
}
