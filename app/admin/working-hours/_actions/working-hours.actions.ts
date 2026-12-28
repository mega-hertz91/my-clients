'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import {
  createTimeOffSchema,
  type ActionResult,
  type TimeOff,
  type UserSchedule,
} from '@/shared/types';
import {
  deleteTimeOffSchema,
  normalizeWeeklySchedule,
  updateWeeklyScheduleSchema,
  type UserScheduleRow,
} from '../_types';

export interface WorkingHoursPageData {
  schedule: UserSchedule[];
  timeOffs: TimeOff[];
}

/**
 * Загрузка базового недельного расписания текущего пользователя.
 */
export async function getWeeklyScheduleAction(): Promise<
  ActionResult<UserSchedule[]>
> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  try {
    const userRows = await sql<UserScheduleRow[]>`
      SELECT schedule
      FROM users
      WHERE id = ${user.id}
      LIMIT 1
    `;

    return {
      success: true,
      data: normalizeWeeklySchedule(userRows[0]?.schedule),
    };
  } catch (error) {
    console.error('getWeeklyScheduleAction error:', error);
    return {
      success: false,
      error: 'Не удалось загрузить график работы',
    };
  }
}

/**
 * Загрузка списка отгулов текущего пользователя.
 */
export async function getTimeOffsAction(): Promise<ActionResult<TimeOff[]>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  try {
    const timeOffRows = await sql<TimeOff[]>`
      SELECT
        id,
        user_id,
        start_date,
        end_date,
        is_full_day,
        start_minutes,
        end_minutes,
        reason,
        created_at
      FROM time_offs
      WHERE user_id = ${user.id}
      ORDER BY start_date ASC, start_minutes ASC NULLS FIRST, created_at DESC
    `;

    return {
      success: true,
      data: timeOffRows,
    };
  } catch (error) {
    console.error('getTimeOffsAction error:', error);
    return {
      success: false,
      error: 'Не удалось загрузить список отгулов',
    };
  }
}

/**
 * Загрузка базового недельного расписания и отгулов текущего пользователя.
 */
export async function getWorkingHoursAction(): Promise<
  ActionResult<WorkingHoursPageData>
> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  try {
    const [userRows, timeOffRows] = await Promise.all([
      sql<UserScheduleRow[]>`
        SELECT schedule
        FROM users
        WHERE id = ${user.id}
        LIMIT 1
      `,
      sql<TimeOff[]>`
        SELECT
          id,
          user_id,
          start_date,
          end_date,
          is_full_day,
          start_minutes,
          end_minutes,
          reason,
          created_at
        FROM time_offs
        WHERE user_id = ${user.id}
        ORDER BY start_date ASC, start_minutes ASC NULLS FIRST, created_at DESC
      `,
    ]);

    const schedule = normalizeWeeklySchedule(userRows[0]?.schedule);

    return {
      success: true,
      data: {
        schedule,
        timeOffs: timeOffRows,
      },
    };
  } catch (error) {
    console.error('getWorkingHoursAction error:', error);
    return {
      success: false,
      error: 'Не удалось загрузить график работы',
    };
  }
}

/**
 * Сохранение базового недельного расписания (7 дней) в users.schedule.
 */
export async function updateWeeklyScheduleAction(
  input: unknown
): Promise<ActionResult<UserSchedule[]>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = updateWeeklyScheduleSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'schedule';
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте корректность графика работы',
      fieldErrors,
    };
  }

  const sortedSchedule = [...parsed.data.schedule].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek
  );

  try {
    const rows = await sql<UserScheduleRow[]>`
      UPDATE users
      SET schedule = ${sql.json(sortedSchedule)}
      WHERE id = ${user.id}
      RETURNING schedule
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Пользователь не найден' };
    }

    revalidatePath('/admin/working-hours');

    return {
      success: true,
      data: normalizeWeeklySchedule(rows[0].schedule),
    };
  } catch (error) {
    console.error('updateWeeklyScheduleAction error:', error);
    return {
      success: false,
      error: 'Не удалось сохранить график работы',
    };
  }
}

/**
 * Создание отгула / исключения графика (перекрывает базовое расписание и обеды).
 */
export async function createTimeOffAction(
  input: unknown
): Promise<ActionResult<TimeOff>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = createTimeOffSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте данные отгула',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const startMinutes = data.isFullDay ? null : data.startMinutes;
  const endMinutes = data.isFullDay ? null : data.endMinutes;
  const reason = data.reason?.trim() ? data.reason.trim() : null;

  try {
    const rows = await sql<TimeOff[]>`
      INSERT INTO time_offs (
        user_id,
        start_date,
        end_date,
        is_full_day,
        start_minutes,
        end_minutes,
        reason
      )
      VALUES (
        ${user.id},
        ${data.startDate},
        ${data.endDate},
        ${data.isFullDay},
        ${startMinutes},
        ${endMinutes},
        ${reason}
      )
      RETURNING
        id,
        user_id,
        start_date,
        end_date,
        is_full_day,
        start_minutes,
        end_minutes,
        reason,
        created_at
    `;

    revalidatePath('/admin/working-hours/time-offs');

    return {
      success: true,
      data: rows[0],
    };
  } catch (error) {
    console.error('createTimeOffAction error:', error);
    return {
      success: false,
      error: 'Не удалось добавить отгул',
    };
  }
}

/**
 * Удаление отгула текущего пользователя.
 */
export async function deleteTimeOffAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = deleteTimeOffSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Некорректный идентификатор отгула',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const rows = await sql<{ id: string }[]>`
      DELETE FROM time_offs
      WHERE id = ${parsed.data.id} AND user_id = ${user.id}
      RETURNING id
    `;

    if (rows.length === 0) {
      return { success: false, error: 'Отгул не найден' };
    }

    revalidatePath('/admin/working-hours/time-offs');

    return {
      success: true,
      data: { id: rows[0].id },
    };
  } catch (error) {
    console.error('deleteTimeOffAction error:', error);
    return {
      success: false,
      error: 'Не удалось удалить отгул',
    };
  }
}
