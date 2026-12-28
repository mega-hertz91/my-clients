'use server';

import { revalidatePath } from 'next/cache';
import { flattenError } from 'zod';
import { sql } from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import type { ActionResult, ServerAction } from '@/shared/types';
import {
  profileSchema,
  updateProfileSchema,
  type Profile,
  type UpdateProfileInput,
} from '../_types';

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
export async function getProfileAction(): Promise<ActionResult<Profile>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  try {
    const rows = await sql<Record<string, unknown>[]>`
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

    const parsed = profileSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('getProfileAction parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные профиля в базе' };
    }

    return {
      success: true,
      data: parsed.data,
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
export const updateProfileAction: ServerAction<UpdateProfileInput> = async (
  _prevState,
  formData
) => {
  const timestamp = Date.now();
  const user = await getCurrentUser();

  if (!user?.id) {
    return {
      timestamp,
      success: false,
      message: 'Необходимо авторизоваться',
    };
  }

  const rawValues = Object.fromEntries(formData.entries());
  const parsed = updateProfileSchema.safeParse(rawValues);

  const getString = (key: string) => {
    const val = rawValues[key];
    return typeof val === 'string' ? val : undefined;
  };

  if (!parsed.success) {
    const slotStep = getString('slotStepMinutes');
    const buffer = getString('bufferMinutes');

    return {
      timestamp,
      success: false,
      message: parsed.error.issues[0]?.message ?? 'Проверьте заполнение полей',
      fieldErrors: flattenError(parsed.error).fieldErrors,
      values: {
        fullName: getString('fullName'),
        username: getString('username'),
        email: getString('email'),
        phone: getString('phone'),
        slug: getString('slug'),
        avatarUrl: getString('avatarUrl'),
        bio: getString('bio'),
        slotStepMinutes: slotStep ? Number(slotStep) : undefined,
        bufferMinutes: buffer !== undefined && buffer !== '' ? Number(buffer) : undefined,
      },
    };
  }

  const data = parsed.data;

  try {
    const rows = await sql<Record<string, unknown>[]>`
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
      return {
        timestamp,
        success: false,
        message: 'Профиль не найден',
      };
    }

    const parsedRow = profileSchema.safeParse(rows[0]);
    if (!parsedRow.success) {
      console.error('updateProfileAction parse error:', parsedRow.error);
      return {
        timestamp,
        success: false,
        message: 'Некорректные данные профиля после сохранения',
      };
    }

    revalidatePath('/admin/profile');

    return {
      timestamp,
      success: true,
      message: 'Профиль обновлён',
      data: {
        fullName: parsedRow.data.fullName,
        username: parsedRow.data.username ?? data.username,
        email: parsedRow.data.email,
        phone: parsedRow.data.phone,
        slug: parsedRow.data.slug,
        avatarUrl: parsedRow.data.avatarUrl,
        bio: parsedRow.data.bio,
        slotStepMinutes: parsedRow.data.slotStepMinutes,
        bufferMinutes: parsedRow.data.bufferMinutes,
      },
    };
  } catch (error) {
    const uniqueError = getUniqueViolationError(error);
    if (uniqueError) {
      return {
        timestamp,
        success: false,
        message: uniqueError.message,
        fieldErrors: uniqueError.field
          ? { [uniqueError.field]: [uniqueError.message] }
          : undefined,
        values: data,
      };
    }

    console.error('updateProfileAction error:', error);
    return {
      timestamp,
      success: false,
      message: 'Не удалось сохранить изменения профиля',
      values: data,
    };
  }
};
