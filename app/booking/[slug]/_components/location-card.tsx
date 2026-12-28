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
    <section className="space-y-2">
      {hasMultiple && (
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Локации">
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
                  'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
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

      <div className="rounded-xl border border-border bg-card px-3 py-2.5 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-semibold text-foreground">
            {selected.title}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
            <Globe className="size-3" aria-hidden="true" />
            {selected.timezone}
          </span>
        </div>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{selected.address}</span>
        </p>
        {selected.description && (
          <p className="text-[11px] text-muted-foreground">{selected.description}</p>
        )}
      </div>
    </section>
  );
}
