'use client';

import { Check, Clock } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui';
import type { PublicService } from '../_types';

interface ServiceSelectorProps {
  services: PublicService[];
  selectedIds: string[];
  onToggleService: (id: string) => void;
}

export function ServiceSelector({
  services,
  selectedIds,
  onToggleService,
}: ServiceSelectorProps) {
  const selectedSet = new Set(selectedIds);
  const selectedServices = services.filter((s) => selectedSet.has(s.id));
  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Выберите услуги</h2>
        {selectedServices.length > 0 && (
          <Badge variant="secondary" className="tabular-nums">
            {selectedServices.length} · {totalDuration} мин · {totalPrice} ₽
          </Badge>
        )}
      </div>

      <div className="space-y-2">
        {services.map((service) => {
          const isSelected = selectedSet.has(service.id);
          return (
            <button
              key={service.id}
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              onClick={() => onToggleService(service.id)}
              className={cn(
                'flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors',
                isSelected
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card hover:bg-muted/50'
              )}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background'
                    )}
                    aria-hidden="true"
                  >
                    {isSelected && <Check className="size-3" />}
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {service.title}
                  </span>
                </div>
                {service.description && (
                  <p className="pl-6 text-xs text-muted-foreground">
                    {service.description}
                  </p>
                )}
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-foreground tabular-nums">
                  {service.price} ₽
                </p>
                <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground tabular-nums">
                  <Clock className="size-3" aria-hidden="true" />
                  <span>{service.durationMinutes} мин</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {selectedServices.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Отметьте одну или несколько услуг, чтобы увидеть свободное время.
        </p>
      )}
    </section>
  );
}
