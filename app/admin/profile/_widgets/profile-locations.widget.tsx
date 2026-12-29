'use client';

import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/shared/components/confirm-action-dialog';
import { Button } from '@/shared/ui';
import type { Location } from '@/shared/types';
import {
  createLocationAction,
  deleteLocationAction,
  updateLocationAction,
} from '../_actions';
import {
  LocationDrawer,
  LocationList,
  type LocationFormValues,
} from '../_components';

interface ProfileLocationsWidgetProps {
  initialLocations: Location[];
}

const EMPTY_FORM: LocationFormValues = {
  title: '', address: '', description: '', timezone: 'Europe/Samara', isActive: true,
};

export function ProfileLocationsWidget({ initialLocations }: ProfileLocationsWidgetProps) {
  const [items, setItems] = useState<Location[]>(initialLocations);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Location | null>(null);
  const [values, setValues] = useState<LocationFormValues>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isSaving, startSaveTransition] = useTransition();

  const openCreate = () => {
    setEditingId(null);
    setValues(EMPTY_FORM);
    setFieldErrors({});
    setOpen(true);
  };

  const openEdit = (loc: Location) => {
    setEditingId(loc.id);
    setValues({
      title: loc.title,
      address: loc.address,
      description: loc.description ?? '',
      timezone: loc.timezone,
      isActive: loc.isActive,
    });
    setFieldErrors({});
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    startSaveTransition(async () => {
      const result = editingId
        ? await updateLocationAction({ id: editingId, ...values })
        : await createLocationAction(values);

      if (!result.success) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        toast.error(result.error);
        return;
      }

      setItems((prev) =>
        editingId
          ? prev.map((item) => (item.id === result.data.id ? result.data : item))
          : [...prev, result.data]
      );
      toast.success(editingId ? 'Локация обновлена' : 'Локация добавлена');
      setOpen(false);
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    const id = confirmDelete.id;
    setPendingId(id);
    const result = await deleteLocationAction({ id });
    setPendingId(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
    setConfirmDelete(null);
    toast.success('Локация удалена');
  };

  return (
    <section className="flex flex-1 flex-col gap-4">
      <p className="text-xs text-muted-foreground">
        Нажмите на локацию для редактирования · свайп вправо для удаления.
      </p>

      <LocationList
        items={items}
        pendingId={pendingId}
        onEdit={openEdit}
        onRequestDelete={setConfirmDelete}
      />

      <div className="mt-auto pt-2">
        <Button type="button" variant="default" size="lg" className="w-full gap-1.5" onClick={openCreate}>
          <Plus className="size-4" />
          <span>Добавить локацию</span>
        </Button>
      </div>

      <LocationDrawer
        open={open}
        isEdit={editingId !== null}
        values={values}
        fieldErrors={fieldErrors}
        isSubmitting={isSaving}
        onOpenChange={setOpen}
        onValuesChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
        onSubmit={handleSubmit}
      />

      <ConfirmActionDialog
        open={confirmDelete !== null}
        title="Удалить локацию?"
        description={
          confirmDelete
            ? `Локация «${confirmDelete.title}» будет удалена. Существующие записи сохранят снимок адреса.`
            : ''
        }
        confirmLabel="Удалить"
        isPending={pendingId !== null}
        onOpenChange={(next) => { if (!next) setConfirmDelete(null); }}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
