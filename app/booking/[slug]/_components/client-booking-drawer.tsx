'use client';

import {
  Button, Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription,
  DrawerFooter, DrawerHeader, DrawerTitle, Field, FieldError, FieldLabel,
  Input, Textarea,
} from '@/shared/ui';

export interface ClientFormValues {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  clientComment: string;
}

interface ClientBookingDrawerProps {
  open: boolean;
  summaryText: string | null;
  totalSummary: string;
  values: ClientFormValues;
  fieldErrors: Record<string, string[]>;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onValuesChange: (patch: Partial<ClientFormValues>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function ClientBookingDrawer({
  open, summaryText, totalSummary, values, fieldErrors,
  isSubmitting, onOpenChange, onValuesChange, onSubmit,
}: ClientBookingDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Оформление записи</DrawerTitle>
          <DrawerDescription>
            {summaryText ? `${summaryText} · ${totalSummary}` : totalSummary}
          </DrawerDescription>
        </DrawerHeader>

        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <DrawerBody className="space-y-4">
            <Field>
              <FieldLabel htmlFor="booking-client-name">Имя</FieldLabel>
              <Input
                id="booking-client-name"
                type="text"
                value={values.clientName}
                onChange={(e) => onValuesChange({ clientName: e.target.value })}
                placeholder="Иван Иванов"
                maxLength={100}
                required
              />
              {fieldErrors.clientName && <FieldError>{fieldErrors.clientName[0]}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="booking-client-phone">Телефон</FieldLabel>
              <Input
                id="booking-client-phone"
                type="tel"
                value={values.clientPhone}
                onChange={(e) => onValuesChange({ clientPhone: e.target.value })}
                placeholder="+7 999 000-11-22"
                maxLength={25}
                required
              />
              {fieldErrors.clientPhone && <FieldError>{fieldErrors.clientPhone[0]}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="booking-client-email">Email (необязательно)</FieldLabel>
              <Input
                id="booking-client-email"
                type="email"
                value={values.clientEmail}
                onChange={(e) => onValuesChange({ clientEmail: e.target.value })}
                placeholder="client@example.com"
                maxLength={255}
              />
              {fieldErrors.clientEmail && <FieldError>{fieldErrors.clientEmail[0]}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="booking-client-comment">Комментарий (необязательно)</FieldLabel>
              <Textarea
                id="booking-client-comment"
                value={values.clientComment}
                onChange={(e) => onValuesChange({ clientComment: e.target.value })}
                placeholder="Пожелания к визиту"
                maxLength={500}
              />
              {fieldErrors.clientComment && <FieldError>{fieldErrors.clientComment[0]}</FieldError>}
            </Field>
          </DrawerBody>

          <DrawerFooter className="grid grid-cols-2 gap-2">
            <DrawerClose
              render={
                <Button type="button" variant="outline" size="lg" disabled={isSubmitting} className="w-full">
                  Отмена
                </Button>
              }
            />
            <Button type="submit" variant="default" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Отправка…' : 'Подтвердить запись'}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
