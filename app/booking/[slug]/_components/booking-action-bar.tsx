'use client';

import { CalendarClock, Clock, MapPin } from 'lucide-react';
import { Button } from '@/shared/ui';

interface BookingActionBarProps {
  selectedCount: number;
  selectedTitles: string;
  totalPrice: number;
  totalDurationMinutes: number;
  locationTitle?: string;
  dateTimeLabel: string | null;
  hintText: string;
  actionLabel: string;
  disabled: boolean;
  onAction: () => void;
}

export function BookingActionBar({
  selectedCount,
  selectedTitles,
  totalPrice,
  totalDurationMinutes,
  locationTitle,
  dateTimeLabel,
  hintText,
  actionLabel,
  disabled,
  onAction,
}: BookingActionBarProps) {
  return (
    <footer className="shrink-0 space-y-3 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] backdrop-blur">
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate text-sm font-medium text-foreground">
            {selectedCount > 0 ? selectedTitles : 'Услуги не выбраны'}
          </p>
          {selectedCount > 0 && (
            <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
              {totalPrice} ₽
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {selectedCount > 0 && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              {totalDurationMinutes} мин
            </span>
          )}
          {locationTitle && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{locationTitle}</span>
            </span>
          )}
          {dateTimeLabel ? (
            <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
              <CalendarClock className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              {dateTimeLabel}
            </span>
          ) : (
            <span>{hintText}</span>
          )}
        </div>
      </div>

      <Button
        type="button"
        variant="default"
        size="lg"
        disabled={disabled}
        onClick={onAction}
        className="w-full"
      >
        {actionLabel}
      </Button>
    </footer>
  );
}
