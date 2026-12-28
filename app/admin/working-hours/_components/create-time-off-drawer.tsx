'use client';

import { Plus } from 'lucide-react';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/shared/ui';
import {
  TimeOffFormFields,
  type TimeOffFormValues,
} from './time-off-form-fields';

export type { TimeOffFormValues };

interface CreateTimeOffDrawerProps {
  open: boolean;
  values: TimeOffFormValues;
  fieldErrors: Record<string, string[]>;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onValuesChange: (patch: Partial<TimeOffFormValues>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function CreateTimeOffDrawer({
  open,
  values,
  fieldErrors,
  isSubmitting,
  onOpenChange,
  onValuesChange,
  onSubmit,
}: CreateTimeOffDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerTrigger
        render={
          <Button type="button" variant="outline" size="sm" className="shrink-0">
            <Plus className="mr-1.5 size-4" />
            Добавить отгул
          </Button>
        }
      />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Новый отгул</DrawerTitle>
          <DrawerDescription>
            Укажите дату или интервал отсутствия. Выбранное время будет закрыто для записи.
          </DrawerDescription>
        </DrawerHeader>

        <form id="create-timeoff-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <DrawerBody className="space-y-4">
            <TimeOffFormFields
              values={values}
              fieldErrors={fieldErrors}
              onValuesChange={onValuesChange}
            />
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
