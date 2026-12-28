'use client';

import { Button } from '@/shared/ui';

interface BookingActionBarProps {
  selectedCount: number;
  totalDurationMinutes: number;
  totalPrice: number;
  summaryText: string | null;
  canBook: boolean;
  onOpenDrawer: () => void;
}

export function BookingActionBar({
  selectedCount,
  totalDurationMinutes,
  totalPrice,
  summaryText,
  canBook,
  onOpenDrawer,
}: BookingActionBarProps) {
  return (
    <div className="fixed bottom-4 left-1/2 z-10 w-11/12 max-w-xl -translate-x-1/2 rounded-2xl border border-border/60 bg-background/90 p-3 shadow-sm backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {selectedCount > 0 ? (
            <p className="truncate text-sm font-semibold text-foreground tabular-nums">
              {totalPrice} ₽ · {totalDurationMinutes} мин
            </p>
          ) : (
            <p className="truncate text-sm font-medium text-muted-foreground">
              Выберите услуги
            </p>
          )}
          <p className="truncate text-xs text-muted-foreground">
            {summaryText ??
              (selectedCount > 0
                ? 'Выберите дату и свободное время'
                : 'Отметьте минимум одну услугу')}
          </p>
        </div>

        <Button
          type="button"
          variant="default"
          size="lg"
          disabled={!canBook}
          onClick={onOpenDrawer}
          className="shrink-0"
        >
          Записаться
        </Button>
      </div>
    </div>
  );
}
