'use client';

import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { CalendarOff, MoreHorizontal, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';
import type { TimeOff } from '@/shared/types';
import { minutesToTimeString } from '../_types';

interface TimeOffListProps {
  items: TimeOff[];
  pendingDeleteId?: string | null;
  onDelete: (id: string) => void;
}

function formatDateLabel(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'd MMM yyyy', { locale: ru });
  } catch {
    return dateStr;
  }
}

export function TimeOffList({
  items,
  pendingDeleteId = null,
  onDelete,
}: TimeOffListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 p-6 text-center">
        <CalendarOff className="mb-2 h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">Отгулов пока нет</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Добавьте отпуск, выходной или временное отсутствие — оно перекроет базовый график и обед.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isRange = item.startDate !== item.endDate;
        const dateText = isRange
          ? `${formatDateLabel(item.startDate)} — ${formatDateLabel(item.endDate)}`
          : formatDateLabel(item.startDate);
        const timeText =
          !item.isFullDay && item.startMinutes !== null && item.endMinutes !== null
            ? `${minutesToTimeString(item.startMinutes)} — ${minutesToTimeString(item.endMinutes)}`
            : null;
        const isDeleting = pendingDeleteId === item.id;

        return (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 rounded-lg border border-border bg-card p-4"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {dateText}
                </span>
                <Badge variant={item.isFullDay ? 'secondary' : 'outline'}>
                  {item.isFullDay ? 'Весь день' : timeText ?? 'Часть дня'}
                </Badge>
              </div>
              {item.reason && (
                <p className="text-sm text-muted-foreground">{item.reason}</p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isDeleting}
                    aria-label="Действия с отгулом"
                  />
                }
              >
                <MoreHorizontal className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Удалить
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      })}
    </div>
  );
}
