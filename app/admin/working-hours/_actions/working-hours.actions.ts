'use server';

import { revalidatePath, updateTag } from 'next/cache';
import {
  createTimeOff,
  deleteTimeOff,
  getTimeOffsByUserId,
  getUserScheduleById,
  updateUserSchedule,
} from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import { getFieldErrors } from '@/shared/lib/utils';
import {
  createTimeOffSchema,
  type ActionResult,
  type TimeOff,
  type UserSchedule,
} from '@/shared/types';
import { deleteTimeOffSchema, updateWeeklyScheduleSchema } from '../_types';

export interface WorkingHoursPageData {
  schedule: UserSchedule[];
  timeOffs: TimeOff[];
}

export async function getWeeklyScheduleAction(): Promise<
  ActionResult<UserSchedule[]>
> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  return getUserScheduleById(user.id);
}

export async function getTimeOffsAction(): Promise<ActionResult<TimeOff[]>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  return getTimeOffsByUserId(user.id);
}

export async function getWorkingHoursAction(): Promise<
  ActionResult<WorkingHoursPageData>
> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const [scheduleResult, timeOffsResult] = await Promise.all([
    getUserScheduleById(user.id),
    getTimeOffsByUserId(user.id),
  ]);

  if (!scheduleResult.success) return scheduleResult;
  if (!timeOffsResult.success) return timeOffsResult;

  return {
    success: true,
    data: {
      schedule: scheduleResult.data,
      timeOffs: timeOffsResult.data,
    },
  };
}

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
      error:
        parsed.error.issues[0]?.message ?? 'Проверьте корректность графика работы',
      fieldErrors,
    };
  }

  const sortedSchedule = [...parsed.data.schedule].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek
  );

  const result = await updateUserSchedule(user.id, sortedSchedule);
  if (!result.success) return result;

  revalidatePath('/admin/working-hours');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');
  return result;
}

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
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const result = await createTimeOff(user.id, parsed.data);
  if (!result.success) return result;

  revalidatePath('/admin/working-hours/time-offs');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');
  return result;
}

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
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const result = await deleteTimeOff(parsed.data.id, user.id);
  if (!result.success) return result;

  revalidatePath('/admin/working-hours/time-offs');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');
  return result;
}
