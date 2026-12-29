import 'server-only';
import {
  locationSchema,
  deleteLocationSchema,
  type Location,
  DeleteLocationInput,
} from '@/shared/types/entity/location.type';
import { sql, type DbClient } from '../client';

export async function getLocationsByUserId(
  userId: string,
  options: { activeOnly?: boolean } = {},
  db: DbClient = sql
) {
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

  return locationSchema.array().parse(rows);
}

export async function getActiveLocationById(
  id: string,
  userId: string,
  db: DbClient = sql
) {
  const rows = await db<Record<string, unknown>[]>`
    SELECT id, user_id, title, address, description, timezone, is_active, created_at
    FROM locations
    WHERE id = ${id}
      AND user_id = ${userId}
      AND is_active = TRUE
    LIMIT 1
  `;

  return locationSchema.safeParse(rows[0])
}

export async function createLocation(data: Location,  db: DbClient = sql) {
  const rows = await db<Record<string, unknown>[]>`
    INSERT INTO locations (user_id, title, address, description, timezone, is_active)
    VALUES (${data.userId}, ${data.title}, ${data.address}, ${data.description}, ${data.timezone}, ${data.isActive})
    RETURNING id, user_id, title, address, description, timezone, is_active, created_at
  `;

  return locationSchema.parse(rows[0]);
}

export async function updateLocation(
  data: Location,
  db: DbClient = sql
) {
  const rows = await db<Record<string, unknown>[]>`
    UPDATE locations
    SET
      title = ${data.title},
      address = ${data.address},
      description = ${data.description},
      timezone = ${data.timezone},
      is_active = ${data.isActive}
    WHERE id = ${data.id}
      AND user_id = ${data.userId}
    RETURNING id, user_id, title, address, description, timezone, is_active, created_at
  `;

  return locationSchema.parse(rows[0]);
}

export async function deleteLocation(
  data: DeleteLocationInput,
  db: DbClient = sql
) {
  const rows = await db<Record<string, unknown>[]>`
    DELETE FROM locations
    WHERE id = ${data.id}
      AND user_id = ${data.userId}
    RETURNING id
  `;

  return deleteLocationSchema.parse(rows[0]);
}
