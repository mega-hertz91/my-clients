'use client';

import { ChevronRight, Globe, MapPin } from 'lucide-react';
import { SwipeableRow } from '@/shared/components/swipeable-row';
import { Badge } from '@/shared/ui';
import type { Location } from '@/shared/types';

interface LocationListProps {
  items: Location[];
  pendingId: string | null;
  onEdit: (location: Location) => void;
  onRequestDelete: (location: Location) => void;
}

export function LocationList({
  items,
  pendingId,
  onEdit,
  onRequestDelete,
}: LocationListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-foreground">Локации не добавлены</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Добавьте адрес приёма, чтобы клиенты могли записаться онлайн.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {items.map((loc) => (
        <SwipeableRow
          key={loc.id}
          actionLabel="Удалить"
          actionIcon="delete"
          disabled={pendingId === loc.id}
          onTap={() => onEdit(loc)}
          onSwipeAction={() => onRequestDelete(loc)}
          className="border-b border-border last:border-b-0"
        >
          <div className="flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/40">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {loc.title}
                </h3>
                <Badge variant={loc.isActive ? 'secondary' : 'outline'}>
                  {loc.isActive ? 'Активна' : 'Скрыта'}
                </Badge>
              </div>
              <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{loc.address}</span>
              </p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Globe className="size-3 shrink-0" aria-hidden="true" />
                <span>{loc.timezone}</span>
              </p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
          </div>
        </SwipeableRow>
      ))}
    </div>
  );
}
