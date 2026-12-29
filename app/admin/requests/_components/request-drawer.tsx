'use client';

import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Calendar, Clock, MapPin, MessageSquare, Phone, User } from 'lucide-react';
import { formatMinutesToTime } from '@/shared/lib/utils';
import {
  Badge, Button, Drawer, DrawerBody, DrawerContent,
  DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, Separator,
} from '@/shared/ui';
import type { Booking } from '@/shared/types';

interface RequestDrawerProps {
  booking: Booking | null;
  isPending: boolean;
  onClose: () => void;
  onApprove: (booking: Booking) => void;
  onRequestReject: (booking: Booking) => void;
}

export function RequestDrawer({
  booking,
  isPending,
  onClose,
  onApprove,
  onRequestReject,
}: RequestDrawerProps) {
  const dateLabel = booking
    ? format(parseISO(booking.bookingDate), 'd MMMM yyyy, EEEE', { locale: ru })
    : '';

  return (
    <Drawer
      open={booking !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Детали заявки</DrawerTitle>
          {booking && (
            <DrawerDescription>
              {booking.clientName} · {booking.bookingCode}
            </DrawerDescription>
          )}
        </DrawerHeader>

        {booking && (
          <>
            <DrawerBody className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant={booking.status === 'cancelled' ? 'destructive' : 'secondary'}>
                  {booking.status === 'cancelled' ? 'Отклонена' : 'Ожидает подтверждения'}
                </Badge>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-foreground">
                  <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="capitalize">{dateLabel}</span>
                </div>
                <div className="flex items-center gap-2 text-foreground tabular-nums">
                  <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span>
                    {formatMinutesToTime(booking.startMinutes)} – {formatMinutesToTime(booking.endMinutes)} ({booking.totalDurationMinutes} мин)
                  </span>
                </div>
                <div className="flex items-center gap-2 text-foreground">
                  <User className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span>{booking.clientName}</span>
                </div>
                <div className="flex items-center gap-2 text-foreground">
                  <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <a href={`tel:${booking.clientPhone}`} className="text-primary hover:underline">
                    {booking.clientPhone}
                  </a>
                </div>
                <div className="flex items-start gap-2 text-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{booking.locationTitleSnapshot}</p>
                    <p className="text-xs text-muted-foreground">{booking.locationAddressSnapshot}</p>
                  </div>
                </div>
                {booking.clientComment && (
                  <div className="flex items-start gap-2 rounded-lg bg-muted/60 p-2.5 text-xs text-muted-foreground">
                    <MessageSquare className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{booking.clientComment}</span>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-1.5 text-sm">
                {booking.servicesSnapshot.map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{s.title} ({s.durationMinutes} мин)</span>
                    <span className="tabular-nums">{s.price} ₽</span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1 font-semibold text-foreground">
                  <span>Итого</span>
                  <span className="tabular-nums">{booking.totalPrice} ₽</span>
                </div>
              </div>
            </DrawerBody>

            <DrawerFooter className="grid grid-cols-2 gap-2">
              {booking.status !== 'cancelled' ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isPending}
                  className="w-full text-destructive hover:text-destructive"
                  onClick={() => onRequestReject(booking)}
                >
                  Отклонить
                </Button>
              ) : (
                <Button type="button" variant="outline" size="lg" className="w-full" onClick={onClose}>
                  Закрыть
                </Button>
              )}
              <Button
                type="button"
                variant="default"
                size="lg"
                disabled={isPending}
                className="w-full"
                onClick={() => onApprove(booking)}
              >
                Подтвердить
              </Button>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
