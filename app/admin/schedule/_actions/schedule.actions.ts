'use server';

import { revalidatePath } from 'next/cache';
import { flattenError } from 'zod';
import { sql } from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import type { ActionResult, ServerAction } from '@/shared/types';
import {
  editBookingVisibleSchema,
  getScheduleDaysInputSchema,
  parseHHMMToMinutes,
  scheduleBookingSchema,
  scheduleDayGroupSchema,
  type EditBookingVisibleInput,
  type ScheduleBooking,
  type SchedulePageData,
} from '../_types/schedule.types';

/**
 * Загрузка расписания, сгруппированного по дням на стороне PostgreSQL,
 * с курсорной пагинацией по booking_date.
 */
export async function getScheduleDaysAction(
  input: unknown = {}
): Promise<ActionResult<SchedulePageData>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsedInput = getScheduleDaysInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return {
      success: false,
      error: 'Некорректные параметры запроса расписания',
      fieldErrors: parsedInput.error.flatten().fieldErrors,
    };
  }

  const { cursorDate = null, limit } = parsedInput.data;

  try {
    const rows = await sql<Record<string, unknown>[]>`
      SELECT
        booking_date AS date,
        (booking_date = CURRENT_DATE) AS is_today,
        COUNT(*)::int AS total_count,
        json_agg(
          json_build_object(
            'id', id,
            'bookingCode', booking_code,
            'status', status,
            'bookingDate', booking_date,
            'startMinutes', start_minutes,
            'endMinutes', end_minutes,
            'totalDurationMinutes', total_duration_minutes,
            'totalPrice', total_price,
            'userIdSnapshot', user_id_snapshot,
            'userNameSnapshot', user_name_snapshot,
            'locationIdSnapshot', location_id_snapshot,
            'locationTitleSnapshot', location_title_snapshot,
            'locationAddressSnapshot', location_address_snapshot,
            'locationTimezoneSnapshot', location_timezone_snapshot,
            'servicesSnapshot', services_snapshot,
            'clientName', client_name,
            'clientPhone', client_phone,
            'clientEmail', client_email,
            'clientComment', client_comment,
            'createdAt', created_at,
            'updatedAt', updated_at
          )
          ORDER BY start_minutes ASC, id ASC
        ) AS bookings
      FROM bookings
      WHERE user_id_snapshot = ${user.id}
        AND status = 'confirmed'
        AND (${cursorDate}::date IS NULL OR booking_date > ${cursorDate}::date)
      GROUP BY booking_date
      ORDER BY booking_date ASC
      LIMIT ${limit + 1}
    `;

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;

    const parsedGroups = scheduleDayGroupSchema.array().safeParse(pageRows);
    if (!parsedGroups.success) {
      console.error('getScheduleDaysAction parse error:', parsedGroups.error);
      return {
        success: false,
        error: 'Ошибка валидации данных расписания',
      };
    }

    const groups = parsedGroups.data;
    const nextCursor = hasMore ? (groups[groups.length - 1]?.date ?? null) : null;

    return {
      success: true,
      data: {
        groups,
        nextCursor,
        hasMore,
      },
    };
  } catch (error) {
    console.error('getScheduleDaysAction error:', error);
    return {
      success: false,
      error: 'Не удалось загрузить расписание',
    };
  }
}

/**
 * Обновление записи из формы быстрого редактирования.
 */
export async function updateScheduleBookingAction(
  bookingId: string,
  _prevState: Parameters<ServerAction<EditBookingVisibleInput>>[0],
  formData: FormData
): Promise<
  Awaited<ReturnType<ServerAction<EditBookingVisibleInput>>> & {
    booking?: ScheduleBooking;
  }
> {
  const timestamp = Date.now();
  const user = await getCurrentUser();
  if (!user?.id) {
    return { timestamp, success: false, message: 'Необходимо авторизоваться' };
  }

  const rawValues = Object.fromEntries(formData.entries());
  const parsed = editBookingVisibleSchema.safeParse(rawValues);

  const getString = (key: string) => {
    const val = rawValues[key];
    return typeof val === 'string' ? val : undefined;
  };

  if (!parsed.success) {
    return {
      timestamp,
      success: false,
      message: parsed.error.issues[0]?.message ?? 'Проверьте заполнение полей',
      fieldErrors: flattenError(parsed.error).fieldErrors,
      values: {
        bookingDate: getString('bookingDate'),
        startTime: getString('startTime'),
        clientName: getString('clientName'),
        clientPhone: getString('clientPhone'),
        clientComment: getString('clientComment'),
      },
    };
  }

  const startMinutes = parseHHMMToMinutes(parsed.data.startTime);
  if (startMinutes === null) {
    return {
      timestamp,
      success: false,
      message: 'Некорректный формат времени',
      fieldErrors: { startTime: ['Формат времени ЧЧ:ММ'] },
      values: parsed.data,
    };
  }

  try {
    const rows = await sql<Record<string, unknown>[]>`
      UPDATE bookings
      SET
        booking_date = ${parsed.data.bookingDate},
        start_minutes = ${startMinutes},
        end_minutes = LEAST(1440, ${startMinutes} + total_duration_minutes),
        client_name = ${parsed.data.clientName},
        client_phone = ${parsed.data.clientPhone},
        client_comment = ${parsed.data.clientComment}
      WHERE id = ${bookingId}
        AND user_id_snapshot = ${user.id}
      RETURNING
        id,
        booking_code,
        status,
        booking_date,
        start_minutes,
        end_minutes,
        total_duration_minutes,
        total_price,
        user_id_snapshot,
        user_name_snapshot,
        location_id_snapshot,
        location_title_snapshot,
        location_address_snapshot,
        location_timezone_snapshot,
        services_snapshot,
        client_name,
        client_phone,
        client_email,
        client_comment,
        created_at,
        updated_at
    `;

    if (rows.length === 0) {
      return {
        timestamp,
        success: false,
        message: 'Запись не найдена',
        values: parsed.data,
      };
    }

    const parsedBooking = scheduleBookingSchema.safeParse(rows[0]);
    if (!parsedBooking.success) {
      console.error('updateScheduleBookingAction parse error:', parsedBooking.error);
      return {
        timestamp,
        success: false,
        message: 'Ошибка валидации обновлённой записи',
      };
    }

    revalidatePath('/admin/schedule');

    return {
      timestamp,
      success: true,
      message: 'Запись обновлена',
      data: parsed.data,
      booking: parsedBooking.data,
    };
  } catch (error) {
    console.error('updateScheduleBookingAction error:', error);
    return {
      timestamp,
      success: false,
      message: 'Не удалось обновить запись',
      values: parsed.data,
    };
  }
}
