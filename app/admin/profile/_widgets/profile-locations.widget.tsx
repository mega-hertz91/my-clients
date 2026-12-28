'use client';

import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui';
import type { Location } from '@/shared/types';
import { createLocationAction, deleteLocationAction, updateLocationAction } from '../_actions';
import { LocationDrawer, LocationList, type LocationFormValues } from '../_components';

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

  const handleToggleActive = async (loc: Location) => {
    setPendingId(loc.id);
    const result = await updateLocationAction({
      id: loc.id, title: loc.title, address: loc.address,
      description: loc.description, timezone: loc.timezone, isActive: !loc.isActive,
    });
    setPendingId(null);
    if (!result.success) { toast.error(result.error); return; }
    setItems((prev) => prev.map((item) => (item.id === result.data.id ? result.data : item)));
    toast.success(result.data.isActive ? 'Локация активирована' : 'Локация скрыта');
  };

  const handleDelete = async (id: string) => {
    setPendingId(id);
    const result = await deleteLocationAction({ id });
    setPendingId(null);
    if (!result.success) { toast.error(result.error); return; }
    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.success('Локация удалена');
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Локации приёма</h2>
          <p className="text-xs text-muted-foreground">Адреса и часовые пояса, доступные клиентам при записи.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Добавить
        </Button>
      </div>

      <LocationList
        items={items}
        pendingId={pendingId}
        onEdit={openEdit}
        onToggleActive={handleToggleActive}
        onDelete={handleDelete}
      />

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
    </section>
  );
}
