import 'server-only';
import { normalizeWeeklySchedule } from '@/shared/lib/schedule';
import {
  lockedUserBookingRowSchema,
  userAuthSchema,
  userProfileSchema,
  userScheduleRowSchema,
  userWithScheduleSchema,
  type ActionResult,
  type LockedUserBookingRow,
  type UserAuth,
  type UserProfile,
  type UserSchedule,
  type UserWithSchedule,
} from '@/shared/types';
import { sql, type DbClient } from '../client';

export type UpdateUserProfilePayload = Pick<
  UserProfile,
  | 'fullName'
  | 'email'
  | 'phone'
  | 'slug'
  | 'avatarUrl'
  | 'bio'
  | 'slotStepMinutes'
  | 'bufferMinutes'
> & {
  username: string;
};

function parseUniqueViolation(error: unknown): {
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

export async function getUsers(
  db: DbClient = sql
): Promise<ActionResult<UserProfile[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT
        id, role, username, email, full_name, phone, avatar_url, bio,
        slug, slot_step_minutes, buffer_minutes, is_active, created_at
      FROM users
      ORDER BY created_at DESC
    `;

    const parsed = userProfileSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getUsers parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные пользователей в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getUsers error:', error);
    return { success: false, error: 'Не удалось загрузить пользователей' };
  }
}

export async function getUserById(
  id: string,
  db: DbClient = sql
): Promise<ActionResult<UserProfile | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT
        id, role, username, email, full_name, phone, avatar_url, bio,
        slug, slot_step_minutes, buffer_minutes, is_active, created_at
      FROM users
      WHERE id = ${id}
      LIMIT 1
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = userProfileSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('getUserById parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные профиля в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getUserById error:', error);
    return { success: false, error: 'Не удалось загрузить данные профиля' };
  }
}

export async function getActiveUserBySlug(
  slug: string,
  db: DbClient = sql
): Promise<ActionResult<UserWithSchedule | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT
        id, role, username, email, full_name, phone, avatar_url, bio,
        slug, slot_step_minutes, buffer_minutes, is_active, created_at, schedule
      FROM users
      WHERE slug = ${slug}
        AND is_active = TRUE
      LIMIT 1
    `;

    if (rows.length === 0) return { success: true, data: null };

    const raw = rows[0];
    const parsed = userWithScheduleSchema.safeParse({
      ...raw,
      schedule: normalizeWeeklySchedule(raw.schedule),
    });

    if (!parsed.success) {
      console.error('getActiveUserBySlug parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные профиля мастера' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getActiveUserBySlug error:', error);
    return { success: false, error: 'Не удалось загрузить страницу мастера' };
  }
}

export async function getUserForAuth(
  identifier: string,
  db: DbClient = sql
): Promise<ActionResult<UserAuth | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, password_hash, role, avatar_url, username, email
      FROM users
      WHERE username = ${identifier} OR email = ${identifier}
      LIMIT 1
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = userAuthSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('getUserForAuth parse error:', parsed.error);
      return { success: false, error: 'Некорректные учётные данные в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getUserForAuth error:', error);
    return { success: false, error: 'Ошибка проверки учётных данных' };
  }
}

export async function getActiveUserForBookingBySlug(
  slug: string,
  options: { lock?: boolean } = {},
  db: DbClient = sql
): Promise<ActionResult<LockedUserBookingRow | null>> {
  try {
    const rows = options.lock
      ? await db<Record<string, unknown>[]>`
          SELECT id, full_name, schedule, slot_step_minutes, buffer_minutes
          FROM users
          WHERE slug = ${slug}
            AND is_active = TRUE
          FOR UPDATE
        `
      : await db<Record<string, unknown>[]>`
          SELECT id, full_name, schedule, slot_step_minutes, buffer_minutes
          FROM users
          WHERE slug = ${slug}
            AND is_active = TRUE
          LIMIT 1
        `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = lockedUserBookingRowSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('getActiveUserForBookingBySlug parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные мастера в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getActiveUserForBookingBySlug error:', error);
    return { success: false, error: 'Не удалось загрузить данные мастера' };
  }
}

export async function getUserForBookingById(
  id: string,
  options: { lock?: boolean } = {},
  db: DbClient = sql
): Promise<ActionResult<LockedUserBookingRow | null>> {
  try {
    const rows = options.lock
      ? await db<Record<string, unknown>[]>`
          SELECT id, full_name, schedule, slot_step_minutes, buffer_minutes
          FROM users
          WHERE id = ${id}
          FOR UPDATE
        `
      : await db<Record<string, unknown>[]>`
          SELECT id, full_name, schedule, slot_step_minutes, buffer_minutes
          FROM users
          WHERE id = ${id}
          LIMIT 1
        `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = lockedUserBookingRowSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('getUserForBookingById parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные пользователя в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getUserForBookingById error:', error);
    return { success: false, error: 'Не удалось загрузить данные пользователя' };
  }
}

export async function getUserScheduleById(
  id: string,
  db: DbClient = sql
): Promise<ActionResult<UserSchedule[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT schedule
      FROM users
      WHERE id = ${id}
      LIMIT 1
    `;

    const parsed = rows[0] ? userScheduleRowSchema.safeParse(rows[0]) : null;
    if (parsed && !parsed.success) {
      return { success: false, error: 'Некорректные данные графика в базе' };
    }

    return { success: true, data: normalizeWeeklySchedule(parsed?.data.schedule) };
  } catch (error) {
    console.error('getUserScheduleById error:', error);
    return { success: false, error: 'Не удалось загрузить график работы' };
  }
}

export async function updateUserSchedule(
  id: string,
  schedule: UserSchedule[],
  db: DbClient = sql
): Promise<ActionResult<UserSchedule[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      UPDATE users
      SET schedule = ${db.json(schedule)}
      WHERE id = ${id}
      RETURNING schedule
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Пользователь не найден' };
    }

    const parsed = userScheduleRowSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректные данные графика после сохранения' };
    }

    return { success: true, data: normalizeWeeklySchedule(parsed.data.schedule) };
  } catch (error) {
    console.error('updateUserSchedule error:', error);
    return { success: false, error: 'Не удалось сохранить график работы' };
  }
}

export async function updateUserProfile(
  id: string,
  data: UpdateUserProfilePayload,
  db: DbClient = sql
): Promise<ActionResult<UserProfile>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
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
      WHERE id = ${id}
      RETURNING
        id, role, username, email, full_name, phone, avatar_url, bio,
        slug, slot_step_minutes, buffer_minutes, is_active, created_at
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Профиль не найден' };
    }

    const parsed = userProfileSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('updateUserProfile parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные профиля после сохранения' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    const unique = parseUniqueViolation(error);
    if (unique) {
      return {
        success: false,
        error: unique.message,
        fieldErrors: unique.field ? { [unique.field]: [unique.message] } : undefined,
      };
    }

    console.error('updateUserProfile error:', error);
    return { success: false, error: 'Не удалось сохранить изменения профиля' };
  }
}
