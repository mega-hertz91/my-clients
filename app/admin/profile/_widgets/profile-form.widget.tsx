'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import {
  Button,
  Field,
  FieldError,
  FieldLabel,
  Input,
  Textarea,
} from '@/shared/ui';
import { updateProfileAction } from '../_actions';
import { ProfileSummary } from '../_components';
import type { ProfileData } from '../_types';

interface ProfileFormWidgetProps {
  initialProfile: ProfileData;
}

interface ProfileFormValues {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  slug: string;
  avatarUrl: string;
  bio: string;
  slotStepMinutes: string;
  bufferMinutes: string;
}

function toFormValues(profile: ProfileData): ProfileFormValues {
  return {
    fullName: profile.fullName,
    username: profile.username,
    email: profile.email,
    phone: profile.phone ?? '',
    slug: profile.slug,
    avatarUrl: profile.avatarUrl ?? '',
    bio: profile.bio ?? '',
    slotStepMinutes: String(profile.slotStepMinutes),
    bufferMinutes: String(profile.bufferMinutes),
  };
}

export function ProfileFormWidget({ initialProfile }: ProfileFormWidgetProps) {
  const [savedProfile, setSavedProfile] = useState<ProfileData>(initialProfile);
  const [values, setValues] = useState<ProfileFormValues>(() =>
    toFormValues(initialProfile)
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  const savedValues = toFormValues(savedProfile);
  const isDirty = JSON.stringify(values) !== JSON.stringify(savedValues);

  const setField = <K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleReset = () => {
    setValues(savedValues);
    setFieldErrors({});
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    startTransition(async () => {
      const result = await updateProfileAction({
        fullName: values.fullName,
        username: values.username,
        email: values.email,
        phone: values.phone,
        slug: values.slug,
        avatarUrl: values.avatarUrl,
        bio: values.bio,
        slotStepMinutes: Number(values.slotStepMinutes),
        bufferMinutes: Number(values.bufferMinutes),
      });

      if (!result.success) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        toast.error(result.error);
        return;
      }

      setSavedProfile(result.data);
      setValues(toFormValues(result.data));
      toast.success('Профиль обновлён');
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ProfileSummary
        profile={savedProfile}
        avatarPreviewUrl={values.avatarUrl}
      />

      <section className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Личные данные
          </h2>
          <p className="text-xs text-muted-foreground">
            Отображаются клиентам и используются для входа в аккаунт.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="profile-full-name">Имя и фамилия</FieldLabel>
            <Input
              id="profile-full-name"
              value={values.fullName}
              disabled={isPending}
              onChange={(e) => setField('fullName', e.target.value)}
              maxLength={100}
              required
            />
            {fieldErrors.fullName && (
              <FieldError>{fieldErrors.fullName[0]}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-username">Логин</FieldLabel>
            <Input
              id="profile-username"
              value={values.username}
              disabled={isPending}
              onChange={(e) => setField('username', e.target.value)}
              maxLength={50}
              required
            />
            {fieldErrors.username && (
              <FieldError>{fieldErrors.username[0]}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-email">Email</FieldLabel>
            <Input
              id="profile-email"
              type="email"
              value={values.email}
              disabled={isPending}
              onChange={(e) => setField('email', e.target.value)}
              maxLength={255}
              required
            />
            {fieldErrors.email && (
              <FieldError>{fieldErrors.email[0]}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-phone">Телефон</FieldLabel>
            <Input
              id="profile-phone"
              type="tel"
              placeholder="+7 999 000-11-22"
              value={values.phone}
              disabled={isPending}
              onChange={(e) => setField('phone', e.target.value)}
              maxLength={25}
            />
            {fieldErrors.phone && (
              <FieldError>{fieldErrors.phone[0]}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-slug">Slug (ссылка)</FieldLabel>
            <Input
              id="profile-slug"
              placeholder="alexey-smirnov"
              value={values.slug}
              disabled={isPending}
              onChange={(e) => setField('slug', e.target.value)}
              maxLength={50}
              required
            />
            {fieldErrors.slug && (
              <FieldError>{fieldErrors.slug[0]}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-avatar-url">URL аватара</FieldLabel>
            <Input
              id="profile-avatar-url"
              type="url"
              placeholder="https://..."
              value={values.avatarUrl}
              disabled={isPending}
              onChange={(e) => setField('avatarUrl', e.target.value)}
            />
            {fieldErrors.avatarUrl && (
              <FieldError>{fieldErrors.avatarUrl[0]}</FieldError>
            )}
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="profile-bio">О себе</FieldLabel>
          <Textarea
            id="profile-bio"
            placeholder="Краткое описание опыта и специализации"
            value={values.bio}
            disabled={isPending}
            onChange={(e) => setField('bio', e.target.value)}
            maxLength={500}
            rows={3}
          />
          <p className="text-right text-xs text-muted-foreground tabular-nums">
            {values.bio.length} / 500
          </p>
          {fieldErrors.bio && <FieldError>{fieldErrors.bio[0]}</FieldError>}
        </Field>
      </section>

      <section className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Параметры записи
          </h2>
          <p className="text-xs text-muted-foreground">
            Влияют на генерацию доступных слотов в календаре бронирования.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="profile-slot-step">
              Шаг слотов (мин)
            </FieldLabel>
            <Input
              id="profile-slot-step"
              type="number"
              min={5}
              max={120}
              step={5}
              value={values.slotStepMinutes}
              disabled={isPending}
              onChange={(e) => setField('slotStepMinutes', e.target.value)}
              className="tabular-nums"
              required
            />
            {fieldErrors.slotStepMinutes && (
              <FieldError>{fieldErrors.slotStepMinutes[0]}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-buffer">
              Буфер между записями (мин)
            </FieldLabel>
            <Input
              id="profile-buffer"
              type="number"
              min={0}
              max={60}
              step={5}
              value={values.bufferMinutes}
              disabled={isPending}
              onChange={(e) => setField('bufferMinutes', e.target.value)}
              className="tabular-nums"
              required
            />
            {fieldErrors.bufferMinutes && (
              <FieldError>{fieldErrors.bufferMinutes[0]}</FieldError>
            )}
          </Field>
        </div>
      </section>

      <div className="flex items-center justify-end gap-2">
        {isDirty && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={handleReset}
          >
            Сбросить
          </Button>
        )}
        <Button
          type="submit"
          variant="default"
          size="sm"
          disabled={!isDirty || isPending}
        >
          {isPending ? 'Сохранение…' : 'Сохранить профиль'}
        </Button>
      </div>
    </form>
  );
}
