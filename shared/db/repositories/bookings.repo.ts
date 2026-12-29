import 'server-only';
import {
  bookingDurationRowSchema,
  bookingIntervalSchema,
  bookingListSchema,
  bookingSchema,
  bookingStatusCountSchema,
  scheduleBookingSchema,
  scheduleDayGroupSchema,
  type ActionResult,
  type BookedServiceSnapshot,
  type Booking,
  type BookingDurationRow,
  type BookingInterval,
  type BookingStatus,
  type BookingStatusCount,
  type ScheduleBooking,
  type ScheduleDayGroup,
} from '@/shared/types';
import { sql, type DbClient } from '../client';

export interface CreateBookingPayload {
  bookingCode: string;
  status: BookingStatus;
  bookingDate: string;
  startMinutes: number;
  endMinutes: number;
  totalDurationMinutes: number;
  totalPrice: number;
  userIdSnapshot: string;
  userNameSnapshot: string;
  locationIdSnapshot: string;
  locationTitleSnapshot: string;
  locationAddressSnapshot: string;
  locationTimezoneSnapshot: string;
  servicesSnapshot: BookedServiceSnapshot[];
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  clientComment: string | null;
}

export interface UpdateBookingDetailsPayload {
  bookingDate: string;
  startMinutes: number;
  endMinutes: number;
  clientName: string;
  clientPhone: string;
  clientComment: string | null;
}

export async function getBookingStatusCountsByUserId(
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<BookingStatusCount>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT status, COUNT(*)::int AS count
      FROM bookings
      WHERE user_id_snapshot = ${userId}
        AND status IN ('pending', 'cancelled')
      GROUP BY status
      ORDER BY status DESC
    `;

    const parsed = bookingStatusCountSchema.safeParse(rows);
    if (!parsed.success) {
      console.error('getBookingStatusCountsByUserId parse error:', parsed.error);
      return { success: false, error: 'Ошибка валидации счётчиков заявок' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getBookingStatusCountsByUserId error:', error);
    return { success: false, error: 'Не удалось загрузить счётчики заявок. Попробуйте позже.' };
  }
}

export async function getBookingsByUserIdAndStatus(
  userId: string,
  status: BookingStatus,
  limit: number = 30,
  db: DbClient = sql
): Promise<ActionResult<Booking[]>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT
        id, booking_code, status, booking_date, start_minutes, end_minutes,
        total_duration_minutes, total_price,
        user_id_snapshot, user_name_snapshot,
        location_id_snapshot, location_title_snapshot, location_address_snapshot, location_timezone_snapshot,
        services_snapshot, client_name, client_phone, client_email, client_comment,
        created_at, updated_at
      FROM bookings
      WHERE user_id_snapshot = ${userId}
        AND status = ${status}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;

    const parsed = bookingListSchema.safeParse(rows);
    if (!parsed.success) {
      console.error('getBookingsByUserIdAndStatus parse error:', parsed.error);
      return { success: false, error: 'Ошибка валидации списка заявок' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getBookingsByUserIdAndStatus error:', error);
    return {
      success: false,
      error: 'Произошла ошибка при получении данных о заявках. Пожалуйста, попробуйте позже.',
    };
  }
}

export async function getConfirmedScheduleDayGroups(
  userId: string,
  options: { cursorDate: string | null; limit: number },
  db: DbClient = sql
): Promise<ActionResult<{ groups: ScheduleDayGroup[]; nextCursor: string | null; hasMore: boolean }>> {
  const { cursorDate, limit } = options;

  try {
    const rows = await db<Record<string, unknown>[]>`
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
      WHERE user_id_snapshot = ${userId}
        AND status = 'confirmed'
        AND booking_date >= CURRENT_DATE
        AND (${cursorDate}::date IS NULL OR booking_date > ${cursorDate}::date)
      GROUP BY booking_date
      ORDER BY booking_date ASC
      LIMIT ${limit + 1}
    `;

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;

    const parsedGroups = scheduleDayGroupSchema.array().safeParse(pageRows);
    if (!parsedGroups.success) {
      console.error('getConfirmedScheduleDayGroups parse error:', parsedGroups.error);
      return { success: false, error: 'Ошибка валидации данных расписания' };
    }

    const groups = parsedGroups.data;
    const nextCursor = hasMore ? (groups[groups.length - 1]?.date ?? null) : null;

    return { success: true, data: { groups, nextCursor, hasMore } };
  } catch (error) {
    console.error('getConfirmedScheduleDayGroups error:', error);
    return { success: false, error: 'Не удалось загрузить расписание' };
  }
}

export async function getActiveBookingIntervalsForDate(
  userId: string,
  bookingDate: string,
  options: { excludeBookingId?: string; lock?: boolean } = {},
  db: DbClient = sql
): Promise<ActionResult<BookingInterval[]>> {
  const { excludeBookingId = null, lock = false } = options;

  try {
    const rows = lock
      ? await db<Record<string, unknown>[]>`
          SELECT id, start_minutes, end_minutes
          FROM bookings
          WHERE user_id_snapshot = ${userId}
            AND booking_date = ${bookingDate}
            AND status NOT IN ('cancelled', 'no_show')
            AND (${excludeBookingId}::uuid IS NULL OR id <> ${excludeBookingId}::uuid)
          FOR UPDATE
        `
      : await db<Record<string, unknown>[]>`
          SELECT id, start_minutes, end_minutes
          FROM bookings
          WHERE user_id_snapshot = ${userId}
            AND booking_date = ${bookingDate}
            AND status NOT IN ('cancelled', 'no_show')
            AND (${excludeBookingId}::uuid IS NULL OR id <> ${excludeBookingId}::uuid)
        `;

    const parsed = bookingIntervalSchema.array().safeParse(rows);
    if (!parsed.success) {
      console.error('getActiveBookingIntervalsForDate parse error:', parsed.error);
      return { success: false, error: 'Ошибка валидации занятых слотов' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('getActiveBookingIntervalsForDate error:', error);
    return { success: false, error: 'Не удалось загрузить занятые слоты' };
  }
}

export async function lockBookingDurationById(
  bookingId: string,
  userId: string,
  db: DbClient = sql
): Promise<ActionResult<BookingDurationRow | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      SELECT id, total_duration_minutes
      FROM bookings
      WHERE id = ${bookingId}
        AND user_id_snapshot = ${userId}
      FOR UPDATE
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = bookingDurationRowSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректные данные записи в базе' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('lockBookingDurationById error:', error);
    return { success: false, error: 'Не удалось заблокировать запись' };
  }
}

export async function createBooking(
  payload: CreateBookingPayload,
  db: DbClient = sql
): Promise<ActionResult<ScheduleBooking>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      INSERT INTO bookings (
        booking_code, status, booking_date, start_minutes, end_minutes,
        total_duration_minutes, total_price,
        user_id_snapshot, user_name_snapshot,
        location_id_snapshot, location_title_snapshot, location_address_snapshot, location_timezone_snapshot,
        services_snapshot, client_name, client_phone, client_email, client_comment
      )
      VALUES (
        ${payload.bookingCode}, ${payload.status}, ${payload.bookingDate},
        ${payload.startMinutes}, ${payload.endMinutes},
        ${payload.totalDurationMinutes}, ${payload.totalPrice},
        ${payload.userIdSnapshot}, ${payload.userNameSnapshot},
        ${payload.locationIdSnapshot}, ${payload.locationTitleSnapshot},
        ${payload.locationAddressSnapshot}, ${payload.locationTimezoneSnapshot},
        ${db.json(payload.servicesSnapshot)},
        ${payload.clientName}, ${payload.clientPhone},
        ${payload.clientEmail}, ${payload.clientComment}
      )
      RETURNING
        id, booking_code, status, booking_date, start_minutes, end_minutes,
        total_duration_minutes, total_price,
        user_id_snapshot, user_name_snapshot,
        location_id_snapshot, location_title_snapshot, location_address_snapshot, location_timezone_snapshot,
        services_snapshot, client_name, client_phone, client_email, client_comment,
        created_at, updated_at
    `;

    const parsed = scheduleBookingSchema.safeParse(rows[0]);
    if (!parsed.success) {
      return { success: false, error: 'Некорректный ответ БД при создании записи' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('createBooking error:', error);
    return { success: false, error: 'Не удалось создать запись' };
  }
}

export async function updateBookingDetails(
  bookingId: string,
  userId: string,
  payload: UpdateBookingDetailsPayload,
  db: DbClient = sql
): Promise<ActionResult<ScheduleBooking | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      UPDATE bookings
      SET
        booking_date = ${payload.bookingDate},
        start_minutes = ${payload.startMinutes},
        end_minutes = ${payload.endMinutes},
        client_name = ${payload.clientName},
        client_phone = ${payload.clientPhone},
        client_comment = ${payload.clientComment}
      WHERE id = ${bookingId}
        AND user_id_snapshot = ${userId}
      RETURNING
        id, booking_code, status, booking_date, start_minutes, end_minutes,
        total_duration_minutes, total_price,
        user_id_snapshot, user_name_snapshot,
        location_id_snapshot, location_title_snapshot, location_address_snapshot, location_timezone_snapshot,
        services_snapshot, client_name, client_phone, client_email, client_comment,
        created_at, updated_at
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = scheduleBookingSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('updateBookingDetails parse error:', parsed.error);
      return { success: false, error: 'Ошибка валидации обновлённой записи' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('updateBookingDetails error:', error);
    return { success: false, error: 'Не удалось обновить запись' };
  }
}

export async function updateBookingStatus(
  bookingId: string,
  userId: string,
  nextStatus: BookingStatus,
  db: DbClient = sql
): Promise<ActionResult<Booking | null>> {
  try {
    const rows = await db<Record<string, unknown>[]>`
      UPDATE bookings
      SET status = ${nextStatus}
      WHERE id = ${bookingId}
        AND user_id_snapshot = ${userId}
      RETURNING
        id, booking_code, status, booking_date, start_minutes, end_minutes,
        total_duration_minutes, total_price,
        user_id_snapshot, user_name_snapshot,
        location_id_snapshot, location_title_snapshot, location_address_snapshot, location_timezone_snapshot,
        services_snapshot, client_name, client_phone, client_email, client_comment,
        created_at, updated_at
    `;

    if (rows.length === 0) return { success: true, data: null };

    const parsed = bookingSchema.safeParse(rows[0]);
    if (!parsed.success) {
      console.error('updateBookingStatus parse error:', parsed.error);
      return { success: false, error: 'Ошибка валидации данных записи' };
    }

    return { success: true, data: parsed.data };
  } catch (error) {
    console.error('updateBookingStatus error:', error);
    return { success: false, error: 'Не удалось обновить статус записи' };
  }
}
