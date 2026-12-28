import 'server-only';
import {
  idRowSchema,
  locationSchema,
  type ActionResult,
  type CreateLocationInput,
  type Location,
  type UpdateLocationInput,
} from '@/shared/types';
import { sql, type DbClient } from '../client';

export async function getLocationsByUserId(
  userId: string,
  options: { activeOnly?: boolean } = {},
  db: DbClient = sql
): Promise<ActionResult<Location[]>> {
  try {
    const rows = options.activeOnly
      ? await db<Record<string, unknown>[]>`
          SELECT id, user_id, title, address, description, timezone, is_active, created_at
          FROM locations
          WHERE user_id = ${userId}
            AND is_active = TRUE
          ORDER BY created_at ASC
        `
      : await db<Record<string, unknown>[]>`
          SELECT id, user_id, title, address, description, timezone, is_active, created_at
          FROM locations
          WHERE user_id = ${userId}
          ORDER BY created_at ASC
        `;

    const parsed = locationSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getLocationsByUserId parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные локаций в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getLocationsByUserId error:', error);
    return { success: false, error: 'Не удалось загрузить список локаций' };
  }
}

export async function getActiveLocationById(
  id: string,
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<Location | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, user_id, title, address, description, timezone, is_active, created_at
      FROM locations
      WHERE id = ${id}
        AND user_id = ${userId}
        AND is_active = TRUE
      LIMIT 1
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = locationSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('getActiveLocationById parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные локации в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getActiveLocationById error:', error);
    return { success: false, error: 'Не удалось загрузить локацию' };
  }
}

export async function createLocation(
  userId: string,
  data: CreateLocationInput,
  db: DbClient = sql
): Promise<ActionResult<Location>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      INSERT INTO locations (user_id, title, address, description, timezone, is_active)
      VALUES (${userId}, ${data.title}, ${data.address}, ${data.description}, ${data.timezone}, ${data.isActive})
      RETURNING id, user_id, title, address, description, timezone, is_active, created_at
    `;

    const parsed = locationSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('createLocation parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные созданной локации' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('createLocation error:', error);
    return { success: false, error: 'Не удалось создать локацию' };
  }
}

export async function updateLocation(
  userId: string,
  data: UpdateLocationInput,
  db: DbClient = sql
): Promise<ActionResult<Location>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      UPDATE locations
      SET
        title = ${data.title},
        address = ${data.address},
        description = ${data.description},
        timezone = ${data.timezone},
        is_active = ${data.isActive}
      WHERE id = ${data.id}
        AND user_id = ${userId}
      RETURNING id, user_id, title, address, description, timezone, is_active, created_at
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Локация не найдена' };
    }

    const parsed = locationSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('updateLocation parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные обновлённой локации' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('updateLocation error:', error);
    return { success: false, error: 'Не удалось обновить локацию' };
  }
}

export async function deleteLocation(
  id: string,
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<{ id: string }>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      DELETE FROM locations
      WHERE id = ${id}
        AND user_id = ${userId}
      RETURNING id
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Локация не найдена' };
    }

    const parsed = idRowSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректный ответ БД при удалении' };
    }

    return { success: true, data: { id: parsed.data.id } };
  } catch (error) {
    console.error('deleteLocation error:', error);
    return { success: false, error: 'Не удалось удалить локацию' };
  }
}
