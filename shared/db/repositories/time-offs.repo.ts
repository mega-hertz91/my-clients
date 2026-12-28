import 'server-only';
import {
  idRowSchema,
  timeOffSchema,
  type ActionResult,
  type CreateTimeOffInput,
  type TimeOff,
} from '@/shared/types';
import { sql, type DbClient } from '../client';

export async function getTimeOffsByUserId(
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<TimeOff[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason, created_at
      FROM time_offs
      WHERE user_id = ${userId}
      ORDER BY start_date ASC, start_minutes ASC NULLS FIRST, created_at DESC
    `;

    const parsed = timeOffSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getTimeOffsByUserId parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные отгулов в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getTimeOffsByUserId error:', error);
    return { success: false, error: 'Не удалось загрузить список отгулов' };
  }
}

export async function getUpcomingTimeOffsByUserId(
  userId: string,
  horizonDays: number = 32,
  db: DbClient = sql
): Promise<ActionResult<TimeOff[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason, created_at
      FROM time_offs
      WHERE user_id = ${userId}
        AND end_date >= (CURRENT_DATE - 1)
        AND start_date <= (CURRENT_DATE + ${horizonDays}::int)
      ORDER BY start_date ASC
    `;

    const parsed = timeOffSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getUpcomingTimeOffsByUserId parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные отгулов в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getUpcomingTimeOffsByUserId error:', error);
    return { success: false, error: 'Не удалось загрузить отгулы' };
  }
}

export async function getTimeOffsForDate(
  userId: string,
  bookingDate: string,
  db: DbClient = sql
): Promise<ActionResult<TimeOff[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason, created_at
      FROM time_offs
      WHERE user_id = ${userId}
        AND start_date <= ${bookingDate}
        AND end_date >= ${bookingDate}
    `;

    const parsed = timeOffSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getTimeOffsForDate parse error:', parsed.error);
      return { success: false, error: 'Некорректные данные отгулов в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getTimeOffsForDate error:', error);
    return { success: false, error: 'Не удалось проверить отгулы' };
  }
}

export async function createTimeOff(
  userId: string,
  data: CreateTimeOffInput,
  db: DbClient = sql
): Promise<ActionResult<TimeOff>> {
  const startMinutes = data.isFullDay ? null : data.startMinutes;
  const endMinutes = data.isFullDay ? null : data.endMinutes;
  const reason = data.reason?.trim() ? data.reason.trim() : null;

  try {
    const rows = await db<Record<string, unknown>[]>`
      INSERT INTO time_offs (user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason)
      VALUES (${userId}, ${data.startDate}, ${data.endDate}, ${data.isFullDay}, ${startMinutes}, ${endMinutes}, ${reason})
      RETURNING id, user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason, created_at
    `;

    const parsed = timeOffSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректные данные созданного отгула' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('createTimeOff error:', error);
    return { success: false, error: 'Не удалось добавить отгул' };
  }
}

export async function deleteTimeOff(
  id: string,
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<{ id: string }>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      DELETE FROM time_offs
      WHERE id = ${id}
        AND user_id = ${userId}
      RETURNING id
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Отгул не найден' };
    }

    const parsed = idRowSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректный ответ БД при удалении' };
    }

    return { success: true, data: { id: parsed.data.id } };
  } catch (error) {
    console.error('deleteTimeOff error:', error);
    return { success: false, error: 'Не удалось удалить отгул' };
  }
}
