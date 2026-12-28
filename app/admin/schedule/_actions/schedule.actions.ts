'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { flattenError } from 'zod';
import {
  getActiveBookingIntervalsForDate,
  getConfirmedScheduleDayGroups,
  getTimeOffsForDate,
  lockBookingDurationById,
  sql,
  updateBookingDetails,
} from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import { getFieldErrors } from '@/shared/lib/utils';
import {
  UUIDSchema,
  type ActionResult,
  type ServerAction,
} from '@/shared/types';
import {
  editBookingVisibleSchema,
  getScheduleDaysInputSchema,
  parseHHMMToMinutes,
  type EditBookingVisibleInput,
  type ScheduleBooking,
  type SchedulePageData,
} from '../_types/schedule.types';

type UpdateTransactionOutcome =
  | { status: 'not_found' }
  | { status: 'out_of_day' }
  | { status: 'slot_conflict' }
  | { status: 'time_off_conflict' }
  | { status: 'db_error'; error: string }
  | { status: 'ok'; booking: ScheduleBooking };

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
      fieldErrors: getFieldErrors(parsedInput.error),
    };
  }

  return getConfirmedScheduleDayGroups(user.id, {
    cursorDate: parsedInput.data.cursorDate ?? null,
    limit: parsedInput.data.limit,
  });
}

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

  const parsedBookingId = UUIDSchema.safeParse(bookingId);
  if (!parsedBookingId.success) {
    return { timestamp, success: false, message: 'Запись не найдена' };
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
    const outcome = await sql.begin<UpdateTransactionOutcome>(async (tx) => {
      const targetRes = await lockBookingDurationById(
        parsedBookingId.data,
        user.id,
        tx
      );
      if (!targetRes.success) return { status: 'db_error', error: targetRes.error };
      if (!targetRes.data) return { status: 'not_found' };

      const endMinutes = startMinutes + targetRes.data.totalDurationMinutes;
      if (endMinutes > 1440) return { status: 'out_of_day' };

      const activeRes = await getActiveBookingIntervalsForDate(
        user.id,
        parsed.data.bookingDate,
        { excludeBookingId: parsedBookingId.data, lock: true },
        tx
      );
      if (!activeRes.success) return { status: 'db_error', error: activeRes.error };

      const hasBookingConflict = activeRes.data.some(
        (slot) => slot.startMinutes < endMinutes && slot.endMinutes > startMinutes
      );
      if (hasBookingConflict) return { status: 'slot_conflict' };

      const timeOffsRes = await getTimeOffsForDate(
        user.id,
        parsed.data.bookingDate,
        tx
      );
      if (!timeOffsRes.success) {
        return { status: 'db_error', error: timeOffsRes.error };
      }

      const hasTimeOffConflict = timeOffsRes.data.some((off) => {
        if (off.isFullDay) return true;
        if (off.startMinutes === null || off.endMinutes === null) return false;
        return off.startMinutes < endMinutes && off.endMinutes > startMinutes;
      });
      if (hasTimeOffConflict) return { status: 'time_off_conflict' };

      const updatedRes = await updateBookingDetails(
        parsedBookingId.data,
        user.id,
        {
          bookingDate: parsed.data.bookingDate,
          startMinutes,
          endMinutes,
          clientName: parsed.data.clientName,
          clientPhone: parsed.data.clientPhone,
          clientComment: parsed.data.clientComment,
        },
        tx
      );
      if (!updatedRes.success) {
        return { status: 'db_error', error: updatedRes.error };
      }
      if (!updatedRes.data) return { status: 'not_found' };

      return { status: 'ok', booking: updatedRes.data };
    });

    switch (outcome.status) {
      case 'not_found':
        return {
          timestamp,
          success: false,
          message: 'Запись не найдена',
          values: parsed.data,
        };
      case 'out_of_day':
        return {
          timestamp,
          success: false,
          message: 'Запись выходит за пределы суток (24:00)',
          fieldErrors: { startTime: ['Запись выходит за пределы суток (24:00)'] },
          values: parsed.data,
        };
      case 'slot_conflict':
        return {
          timestamp,
          success: false,
          message: 'Выбранное время пересекается с другой записью',
          fieldErrors: { startTime: ['Время уже занято другой записью'] },
          values: parsed.data,
        };
      case 'time_off_conflict':
        return {
          timestamp,
          success: false,
          message: 'Выбранное время перекрывается отгулом',
          fieldErrors: { startTime: ['На это время запланирован отгул'] },
          values: parsed.data,
        };
      case 'db_error':
        return {
          timestamp,
          success: false,
          message: outcome.error,
          values: parsed.data,
        };
      case 'ok':
        revalidatePath('/admin/schedule');
        updateTag('public-booking-slots');
        return {
          timestamp,
          success: true,
          message: 'Запись обновлена',
          data: parsed.data,
          booking: outcome.booking,
        };
    }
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
