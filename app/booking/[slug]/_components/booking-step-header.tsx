'use client';

import { ChevronLeft } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui';

export type BookingStep = 'services' | 'datetime';

interface BookingStepHeaderProps {
  step: BookingStep;
  selectedSummary: string;
  onBack: () => void;
}

export function BookingStepHeader({
  step,
  selectedSummary,
  onBack,
}: BookingStepHeaderProps) {
  return (
    <div className="shrink-0 border-b border-border/60 bg-background px-4 py-2">
      <div className="flex items-center justify-between gap-2">
        {step === 'datetime' ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="-ml-2 h-7 px-2 text-xs"
          >
            <ChevronLeft className="mr-0.5 size-4" />
            Услуги
          </Button>
        ) : (
          <span className="text-xs font-medium text-muted-foreground">
            Шаг 1 из 2 · Место и услуги
          </span>
        )}

        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span
            className={cn(
              'h-1.5 w-6 rounded-full transition-colors',
              step === 'services' ? 'bg-primary' : 'bg-primary/40'
            )}
          />
          <span
            className={cn(
              'h-1.5 w-6 rounded-full transition-colors',
              step === 'datetime' ? 'bg-primary' : 'bg-muted'
            )}
          />
        </div>
      </div>

      {step === 'datetime' && (
        <p className="mt-1 truncate text-xs text-muted-foreground">
          Шаг 2 из 2 · {selectedSummary}
        </p>
      )}
    </div>
  );
}
