'use client';

import { Globe, MapPin } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { PublicLocation } from '../_types';

interface LocationCardProps {
  locations: PublicLocation[];
  selectedLocationId: string;
  onSelectLocation: (id: string) => void;
}

export function LocationCard({
  locations,
  selectedLocationId,
  onSelectLocation,
}: LocationCardProps) {
  const selected =
    locations.find((loc) => loc.id === selectedLocationId) ?? locations[0];
  if (!selected) return null;

  const hasMultiple = locations.length > 1;

  return (
    <section className="space-y-2.5">
      <h2 className="text-sm font-semibold text-foreground">
        {hasMultiple ? 'Выберите локацию' : 'Место приёма'}
      </h2>

      {hasMultiple && (
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Локации">
          {locations.map((loc) => {
            const active = loc.id === selected.id;
            return (
              <button
                key={loc.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectLocation(loc.id)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                )}
              >
                {loc.title}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-3.5 space-y-1.5">
        <p className="text-sm font-medium text-foreground">{selected.title}</p>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{selected.address}</span>
        </p>
        {selected.description && (
          <p className="text-xs text-muted-foreground">{selected.description}</p>
        )}
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Globe className="size-3 shrink-0" aria-hidden="true" />
          <span>Часовой пояс: {selected.timezone}</span>
        </p>
      </div>
    </section>
  );
}
