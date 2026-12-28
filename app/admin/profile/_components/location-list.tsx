'use client';

import { Globe, MapPin, MoreHorizontal } from 'lucide-react';
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';
import type { Location } from '@/shared/types';

interface LocationListProps {
  items: Location[];
  pendingId: string | null;
  onEdit: (location: Location) => void;
  onToggleActive: (location: Location) => void;
  onDelete: (id: string) => void;
}

export function LocationList({
  items,
  pendingId,
  onEdit,
  onToggleActive,
  onDelete,
}: LocationListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-foreground">Локации не добавлены</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Добавьте адрес приёма, чтобы клиенты могли записаться онлайн.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((loc) => {
        const isBusy = pendingId === loc.id;
        return (
          <article
            key={loc.id}
            className="rounded-lg border border-border bg-card p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {loc.title}
                  </h3>
                  <Badge variant={loc.isActive ? 'secondary' : 'outline'}>
                    {loc.isActive ? 'Активна' : 'Скрыта'}
                  </Badge>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{loc.address}</span>
                </p>
                {loc.description && (
                  <p className="text-xs text-muted-foreground">{loc.description}</p>
                )}
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Globe className="size-3 shrink-0" aria-hidden="true" />
                  <span>{loc.timezone}</span>
                </p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isBusy}
                      aria-label={`Действия для локации ${loc.title}`}
                    />
                  }
                >
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(loc)}>
                    Редактировать
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onToggleActive(loc)}>
                    {loc.isActive ? 'Скрыть локацию' : 'Активировать'}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    className="text-destructive focus:text-destructive"
                    onClick={() => onDelete(loc.id)}
                  >
                    Удалить
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </article>
        );
      })}
    </div>
  );
}
