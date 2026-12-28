'use client';

import type { ReactNode } from 'react';
import { Input } from '@/shared/ui';

const TIME_INPUT_CLASS =
  'h-9 w-full min-w-0 max-w-full appearance-none px-2 py-0 text-center text-sm leading-none tabular-nums md:text-sm [&::-webkit-date-and-time-value]:text-center [&::-webkit-calendar-picker-indicator]:m-0 [&::-webkit-calendar-picker-indicator]:p-0 lg:w-24';

interface TimeRangeRowProps {
  icon: ReactNode;
  startValue: string;
  endValue: string;
  startLabel: string;
  endLabel: string;
  disabled?: boolean;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  trailingAction?: ReactNode;
}

export function TimeRangeRow({
  icon,
  startValue,
  endValue,
  startLabel,
  endLabel,
  disabled = false,
  onStartChange,
  onEndChange,
  trailingAction,
}: TimeRangeRowProps) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {icon}
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <div className="min-w-0 flex-1">
          <Input
            type="time"
            aria-label={startLabel}
            value={startValue}
            disabled={disabled}
            onChange={(e) => onStartChange(e.target.value)}
            className={TIME_INPUT_CLASS}
          />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">—</span>
        <div className="min-w-0 flex-1">
          <Input
            type="time"
            aria-label={endLabel}
            value={endValue}
            disabled={disabled}
            onChange={(e) => onEndChange(e.target.value)}
            className={TIME_INPUT_CLASS}
          />
        </div>
      </div>
      {trailingAction ?? <span className="size-7 shrink-0" aria-hidden="true" />}
    </div>
  );
}
