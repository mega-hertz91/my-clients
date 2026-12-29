'use client';

import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Calendar, Clock, FileText } from 'lucide-react';
import {
  Badge,
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui';
import type { TimeOff } from '@/shared/types';
import { minutesToTimeString } from '../_types';

interface TimeOffDetailDrawerProps {
  item: TimeOff | null;
  onClose: () => void;
  onRequestDelete: (item: TimeOff) => void;
}

function formatFullDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'd MMMM yyyy', { locale: ru });
  } catch {
    return dateStr;
  }
}

export function TimeOffDetailDrawer({
  item,
  onClose,
  onRequestDelete,
}: TimeOffDetailDrawerProps) {
  const dateLabel = item
    ? item.startDate === item.endDate
      ? formatFullDate(item.startDate)
      : `${formatFullDate(item.startDate)} — ${formatFullDate(item.endDate)}`
    : '';

  return (
    <Drawer open={item !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Детали отгула</DrawerTitle>
          <DrawerDescription>Исключение перекрывает рабочие часы и обед.</DrawerDescription>
        </DrawerHeader>

        {item && (
          <>
            <DrawerBody className="space-y-3 text-sm">
              <Badge variant={item.isFullDay ? 'secondary' : 'outline'}>
                {item.isFullDay ? 'Весь день / период' : 'Часть дня'}
              </Badge>

              <div className="flex items-center gap-2 text-foreground">
                <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{dateLabel}</span>
              </div>

              {!item.isFullDay && item.startMinutes !== null && item.endMinutes !== null && (
                <div className="flex items-center gap-2 text-foreground tabular-nums">
                  <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span>
                    {minutesToTimeString(item.startMinutes)} — {minutesToTimeString(item.endMinutes)}
                  </span>
                </div>
              )}

              {item.reason && (
                <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                  <FileText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{item.reason}</span>
                </div>
              )}
            </DrawerBody>

            <DrawerFooter className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full text-destructive hover:text-destructive"
                onClick={() => onRequestDelete(item)}
              >
                Удалить
              </Button>
              <DrawerClose
                render={
                  <Button type="button" variant="default" size="lg" className="w-full">
                    Закрыть
                  </Button>
                }
              />
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
