import 'server-only';
import {
  serviceSchema,
  type ActionResult,
  type Service,
} from '@/shared/types';
import { sql, type DbClient } from '../client';

export async function getServicesByUserId(
  userId: string,
  options: { activeOnly?: boolean } = {},
  db: DbClient = sql
): Promise<ActionResult<Service[]>> {
  try {
    const rows = options.activeOnly
      ? await db<Record<string, unknown>[]>`
          SELECT id, user_id, title, description, price, duration_minutes, sort_order, is_active, created_at
          FROM services
          WHERE user_id = ${userId}
            AND is_active = TRUE
          ORDER BY sort_order ASC, created_at ASC
        `
      : await db<Record<string, unknown>[]>`
          SELECT id, user_id, title, description, price, duration_minutes, sort_order, is_active, created_at
          FROM services
          WHERE user_id = ${userId}
          ORDER BY sort_order ASC, created_at ASC
        `;

    const parsed = serviceSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getServicesByUserId parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные услуг в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getServicesByUserId error:', error);
    return { success: false, error: 'Не удалось загрузить список услуг' };
  }
}

export async function getActiveServicesByIds(
  userId: string,
  serviceIds: string[],
  db: DbClient = sql
): Promise<ActionResult<Service[]>> {
  if (serviceIds.length === 0) return { success: true, data: [] };

  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, user_id, title, description, price, duration_minutes, sort_order, is_active, created_at
      FROM services
      WHERE user_id = ${userId}
        AND is_active = TRUE
        AND id IN ${db(serviceIds)}
      ORDER BY sort_order ASC, created_at ASC
    `;

    const parsed = serviceSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getActiveServicesByIds parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные услуг в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getActiveServicesByIds error:', error);
    return { success: false, error: 'Не удалось загрузить выбранные услуги' };
  }
}

export async function getServiceById(
  id: string,
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<Service | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, user_id, title, description, price, duration_minutes, sort_order, is_active, created_at
      FROM services
      WHERE id = ${id}
        AND user_id = ${userId}
      LIMIT 1
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = serviceSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректные данные услуги в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getServiceById error:', error);
    return { success: false, error: 'Не удалось загрузить услугу' };
  }
}
