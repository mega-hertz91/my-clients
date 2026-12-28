'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import type { ActionResult } from '@/shared/types';
import { updateProfileSchema, type ProfileData } from '../_types';

function getUniqueViolationError(error: unknown): {
  field: 'username' | 'email' | 'slug' | null;
  message: string;
} | null {
  if (typeof error !== 'object' || error === null) return null;
  if (!('code' in error) || error.code !== '23505') return null;

  const constraint =
    'constraint_name' in error && typeof error.constraint_name === 'string'
      ? error.constraint_name
      : 'detail' in error && typeof error.detail === 'string'
        ? error.detail
        : '';

  if (constraint.includes('username')) {
    return { field: 'username', message: 'Этот логин уже занят' };
  }
  if (constraint.includes('email')) {
    return { field: 'email', message: 'Этот email уже используется' };
  }
  if (constraint.includes('slug')) {
    return { field: 'slug', message: 'Этот адрес страницы уже занят' };
  }
  return {
    field: null,
    message: 'Логин, email или адрес страницы уже заняты другим пользователем',
  };
}

/**
 * Загрузка всех полей профиля текущего пользователя кроме расписания и password_hash.
 */
export async function getProfileAction(): Promise<ActionResult<ProfileData>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  try {
    const rows = await sql<ProfileData[]>`
      SELECT
        id,
        role,
        username,
        email,
        full_name,
        phone,
        avatar_url,
        bio,
        slug,
        slot_step_minutes,
        buffer_minutes,
        is_active,
        created_at
      FROM users
      WHERE id = ${user.id}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Профиль не найден' };
    }

    return {
      success: true,
      data: rows[0],
    };
  } catch (error) {
    console.error('getProfileAction error:', error);
    return {
      success: false,
      error: 'Не удалось загрузить данные профиля',
    };
  }
}

/**
 * Обновление редактируемых полей профиля текущего пользователя (без расписания).
 */
export async function updateProfileAction(
  input: unknown
): Promise<ActionResult<ProfileData>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте заполнение полей',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    const rows = await sql<ProfileData[]>`
      UPDATE users
      SET
        full_name = ${data.fullName},
        username = ${data.username},
        email = ${data.email},
        phone = ${data.phone},
        slug = ${data.slug},
        avatar_url = ${data.avatarUrl},
        bio = ${data.bio},
        slot_step_minutes = ${data.slotStepMinutes},
        buffer_minutes = ${data.bufferMinutes}
      WHERE id = ${user.id}
      RETURNING
        id,
        role,
        username,
        email,
        full_name,
        phone,
        avatar_url,
        bio,
        slug,
        slot_step_minutes,
        buffer_minutes,
        is_active,
        created_at
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Профиль не найден' };
    }

    revalidatePath('/admin/profile');

    return {
      success: true,
      data: rows[0],
    };
  } catch (error) {
    const uniqueError = getUniqueViolationError(error);
    if (uniqueError) {
      return {
        success: false,
        error: uniqueError.message,
        fieldErrors: uniqueError.field
          ? { [uniqueError.field]: [uniqueError.message] }
          : undefined,
      };
    }

    console.error('updateProfileAction error:', error);
    return {
      success: false,
      error: 'Не удалось сохранить изменения профиля',
    };
  }
}
