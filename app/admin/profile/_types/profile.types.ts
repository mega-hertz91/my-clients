import { z } from 'zod';
import { userSchema, type FormSchema, type UserRole } from '@/shared/types';

/**
 * Схема профиля пользователя из таблицы users (без schedule и updatedAt).
 */
export const profileSchema = userSchema.omit({
  schedule: true,
  updatedAt: true,
});

export type Profile = z.infer<typeof profileSchema>;

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Администратор',
  master: 'Мастер',
};

const optionalNullableString = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value.length > 0 ? value : null))
    .nullable();

/**
 * Схема обновления профиля на основе userSchema с meta() для генерации формы.
 */
export const updateProfileSchema = profileSchema
  .pick({
    fullName: true,
    username: true,
    email: true,
    phone: true,
    slug: true,
    avatarUrl: true,
    bio: true,
    slotStepMinutes: true,
    bufferMinutes: true,
  })
  .extend({
    fullName: z
      .string()
      .trim()
      .min(2, 'Укажите имя (минимум 2 символа)')
      .max(100, 'Имя не должно превышать 100 символов')
      .meta({
        label: 'Имя и фамилия',
        placeholder: 'Введите имя и фамилию',
        type: 'text',
      }),
    username: z
      .string()
      .trim()
      .min(3, 'Логин должен быть минимум 3 символа')
      .max(50, 'Логин не должен превышать 50 символов')
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        'Допустимы латинские буквы, цифры, точка, дефис и подчёркивание'
      )
      .meta({
        label: 'Логин',
        placeholder: 'master_dev',
        type: 'text',
      }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Некорректный email')
      .max(255, 'Email не должен превышать 255 символов')
      .meta({
        label: 'Email',
        placeholder: 'master@example.com',
        type: 'email',
      }),
    phone: optionalNullableString(
      25,
      'Телефон не должен превышать 25 символов'
    ).meta({
      label: 'Телефон',
      placeholder: '+7 999 000-11-22',
      type: 'text',
    }),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, 'Адрес страницы должен быть минимум 2 символа')
      .max(50, 'Адрес страницы не должен превышать 50 символов')
      .regex(
        /^[a-z0-9-]+$/,
        'Допустимы строчные латинские буквы, цифры и дефис'
      )
      .meta({
        label: 'Slug (ссылка)',
        placeholder: 'alexey-smirnov',
        type: 'text',
      }),
    avatarUrl: z
      .string()
      .trim()
      .transform((value) => (value.length > 0 ? value : null))
      .nullable()
      .refine(
        (value) => value === null || /^https?:\/\/.+/.test(value),
        'URL аватара должен начинаться с http:// или https://'
      )
      .meta({
        label: 'URL аватара',
        placeholder: 'https://...',
        type: 'text',
      }),
    bio: optionalNullableString(
      500,
      'Описание не должно превышать 500 символов'
    ).meta({
      label: 'О себе',
      placeholder: 'Краткое описание опыта и специализации',
      type: 'textarea',
    }),
    slotStepMinutes: z.coerce
      .number()
      .int('Укажите целое число минут')
      .min(5, 'Минимум 5 минут')
      .max(120, 'Максимум 120 минут')
      .meta({
        label: 'Шаг слотов (мин)',
        placeholder: '30',
        type: 'number',
        description: 'Влияет на частоту свободных слотов (от 5 до 120 мин).',
      }),
    bufferMinutes: z.coerce
      .number()
      .int('Укажите целое число минут')
      .min(0, 'Не может быть отрицательным')
      .max(60, 'Максимум 60 минут')
      .meta({
        label: 'Буфер между записями (мин)',
        placeholder: '0',
        type: 'number',
        description: 'Пауза после каждой записи (от 0 до 60 мин).',
      }),
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const profileFormSchema: FormSchema<typeof updateProfileSchema> = {
  id: 'profile-form',
  title: 'Настройки профиля',
  validationSchema: updateProfileSchema,
  submitLabel: 'Сохранить профиль',
};
