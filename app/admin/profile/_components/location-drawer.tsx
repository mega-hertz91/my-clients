'use client';

import {
  Button, Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription,
  DrawerFooter, DrawerHeader, DrawerTitle, Field, FieldError, FieldLabel,
  Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Textarea,
} from '@/shared/ui';
import { LOCATION_TIMEZONES } from '@/shared/types';

export interface LocationFormValues {
  title: string;
  address: string;
  description: string;
  timezone: string;
  isActive: boolean;
}

interface LocationDrawerProps {
  open: boolean;
  isEdit: boolean;
  values: LocationFormValues;
  fieldErrors: Record<string, string[]>;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onValuesChange: (patch: Partial<LocationFormValues>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function LocationDrawer({
  open, isEdit, values, fieldErrors, isSubmitting, onOpenChange, onValuesChange, onSubmit,
}: LocationDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{isEdit ? 'Редактирование локации' : 'Новая локация'}</DrawerTitle>
          <DrawerDescription>
            Адрес и часовой пояс используются для расчёта свободных слотов на странице записи.
          </DrawerDescription>
        </DrawerHeader>

        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <DrawerBody className="space-y-4">
            <Field>
              <FieldLabel htmlFor="loc-title">Название</FieldLabel>
              <Input
                id="loc-title"
                value={values.title}
                onChange={(e) => onValuesChange({ title: e.target.value })}
                placeholder="Например, Студия на Пушкинской"
                maxLength={100}
                required
              />
              {fieldErrors.title && <FieldError>{fieldErrors.title[0]}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="loc-address">Адрес</FieldLabel>
              <Input
                id="loc-address"
                value={values.address}
                onChange={(e) => onValuesChange({ address: e.target.value })}
                placeholder="г. Ижевск, ул. Пушкинская, 200"
                maxLength={255}
                required
              />
              {fieldErrors.address && <FieldError>{fieldErrors.address[0]}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="loc-timezone">Часовой пояс</FieldLabel>
              <Select
                value={values.timezone}
                onValueChange={(val) => { if (val) onValuesChange({ timezone: val }); }}
              >
                <SelectTrigger id="loc-timezone" className="w-full">
                  <SelectValue placeholder="Выберите часовой пояс" />
                </SelectTrigger>
                <SelectContent>
                  {LOCATION_TIMEZONES.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors.timezone && <FieldError>{fieldErrors.timezone[0]}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="loc-description">Как добраться (необязательно)</FieldLabel>
              <Textarea
                id="loc-description"
                value={values.description}
                onChange={(e) => onValuesChange({ description: e.target.value })}
                placeholder="Вход со двора, домофон, парковка"
                maxLength={1000}
              />
              {fieldErrors.description && <FieldError>{fieldErrors.description[0]}</FieldError>}
            </Field>

            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-foreground">Активна для записи</p>
                <p className="text-xs text-muted-foreground">Отображается на публичной странице</p>
              </div>
              <Switch
                checked={values.isActive}
                onCheckedChange={(checked) => onValuesChange({ isActive: checked })}
                aria-label="Активна для записи"
              />
            </div>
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
              {isSubmitting ? 'Сохранение…' : 'Сохранить'}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
