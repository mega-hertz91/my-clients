import { z } from 'zod';
import type { UserRole } from '@/shared/types';

/**
 * Профиль пользователя (все колонки таблицы users кроме schedule и password_hash).
 */
export interface ProfileData {
  id: string;
  role: UserRole;
  username: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
  slug: string;
  slotStepMinutes: number;
  bufferMinutes: number;
  isActive: boolean;
  createdAt: Date;
}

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
 * Схема обновления профиля пользователя (без расписания).
 */
export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Укажите имя (минимум 2 символа)')
    .max(100, 'Имя не должно превышать 100 символов'),
  username: z
    .string()
    .trim()
    .min(3, 'Логин должен быть минимум 3 символа')
    .max(50, 'Логин не должен превышать 50 символов')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Допустимы латинские буквы, цифры, точка, дефис и подчёркивание'
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Некорректный email')
    .max(255, 'Email не должен превышать 255 символов'),
  phone: optionalNullableString(25, 'Телефон не должен превышать 25 символов'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, 'Адрес страницы должен быть минимум 2 символа')
    .max(50, 'Адрес страницы не должен превышать 50 символов')
    .regex(
      /^[a-z0-9-]+$/,
      'Допустимы строчные латинские буквы, цифры и дефис'
    ),
  avatarUrl: z
    .string()
    .trim()
    .transform((value) => (value.length > 0 ? value : null))
    .nullable()
    .refine(
      (value) => value === null || /^https?:\/\/.+/.test(value),
      'URL аватара должен начинаться с http:// или https://'
    ),
  bio: optionalNullableString(500, 'Описание не должно превышать 500 символов'),
  slotStepMinutes: z.coerce
    .number()
    .int('Укажите целое число минут')
    .min(5, 'Минимум 5 минут')
    .max(120, 'Максимум 120 минут'),
  bufferMinutes: z.coerce
    .number()
    .int('Укажите целое число минут')
    .min(0, 'Не может быть отрицательным')
    .max(60, 'Максимум 60 минут'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
