'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath, updateTag } from 'next/cache';
import {
  createBooking,
  getActiveBookingIntervalsForDate,
  getActiveLocationById,
  getActiveServicesByIds,
  getLocationsByUserId,
  getServicesByUserId,
  getTimeOffsForDate,
  getUpcomingTimeOffsByUserId,
  getUserForBookingById,
  getUserScheduleById,
  sql,
} from '@/shared/db';
import { normalizeWeeklySchedule } from '@/shared/lib/schedule';
import { getCurrentUser } from '@/shared/lib/session';
import {
  computeAvailableSlots,
  getBookingDateWindow,
  isDateWithinHorizon,
} from '@/shared/lib/slots';
import { getFieldErrors } from '@/shared/lib/utils';
import type { ActionResult, BookedServiceSnapshot } from '@/shared/types';
import {
  adminAvailableSlotsInputSchema,
  createQuickBookingSchema,
  type QuickBookingContext,
  type ScheduleBooking,
} from '../_types/schedule.types';

type QuickBookingTxOutcome =
  | { status: 'user_not_found' }
  | { status: 'location_not_found' }
  | { status: 'services_unavailable' }
  | { status: 'out_of_horizon' }
  | { status: 'slot_unavailable' }
  | { status: 'db_error'; error: string }
  | { status: 'ok'; booking: ScheduleBooking };

export async function getQuickBookingContextAction(): Promise<
  ActionResult<QuickBookingContext>
> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const [scheduleRes, locationsRes, servicesRes, timeOffsRes] = await Promise.all([
    getUserScheduleById(user.id),
    getLocationsByUserId(user.id, { activeOnly: true }),
    getServicesByUserId(user.id, { activeOnly: true }),
    getUpcomingTimeOffsByUserId(user.id, 32),
  ]);

  if (!scheduleRes.success) return scheduleRes;
  if (!locationsRes.success) return locationsRes;
  if (!servicesRes.success) return servicesRes;
  if (!timeOffsRes.success) return timeOffsRes;

  return {
    success: true,
    data: {
      schedule: scheduleRes.data,
      locations: locationsRes.data.map(({ id, title, address, timezone }) => ({
        id, title, address, timezone,
      })),
      services: servicesRes.data.map(({ id, title, price, durationMinutes }) => ({
        id, title, price, durationMinutes,
      })),
      timeOffs: timeOffsRes.data.map(({ startDate, endDate, isFullDay }) => ({
        startDate, endDate, isFullDay,
      })),
    },
  };
}

export async function getAdminAvailableSlotsAction(
  input: unknown
): Promise<ActionResult<number[]>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = adminAvailableSlotsInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Некорректные параметры слотов',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const { locationId, serviceIds, bookingDate } = parsed.data;
  const [userRes, locationRes, servicesRes] = await Promise.all([
    getUserForBookingById(user.id),
    getActiveLocationById(locationId, user.id),
    getActiveServicesByIds(user.id, serviceIds),
  ]);

  if (!userRes.success) return userRes;
  if (!userRes.data) return { success: false, error: 'Пользователь не найден' };
  if (!locationRes.success) return locationRes;
  if (!locationRes.data) return { success: false, error: 'Локация недоступна' };
  if (!servicesRes.success) return servicesRes;
  if (servicesRes.data.length !== serviceIds.length) {
    return { success: false, error: 'Выбранные услуги недоступны' };
  }

  const dateWindow = getBookingDateWindow(locationRes.data.timezone);
  if (!isDateWithinHorizon(bookingDate, dateWindow)) {
    return { success: false, error: 'Запись доступна только на ближайшие 30 дней' };
  }

  const totalDurationMinutes = servicesRes.data.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  const [bookingsRes, timeOffsRes] = await Promise.all([
    getActiveBookingIntervalsForDate(user.id, bookingDate),
    getTimeOffsForDate(user.id, bookingDate),
  ]);
  if (!bookingsRes.success) return bookingsRes;
  if (!timeOffsRes.success) return timeOffsRes;

  const slots = computeAvailableSlots({
    bookingDate,
    schedule: normalizeWeeklySchedule(userRes.data.schedule),
    slotStepMinutes: userRes.data.slotStepMinutes,
    bufferMinutes: userRes.data.bufferMinutes,
    totalDurationMinutes,
    activeBookings: bookingsRes.data,
    timeOffs: timeOffsRes.data,
    dateWindow,
  });

  return { success: true, data: slots };
}

export async function createQuickBookingAction(
  input: unknown
): Promise<ActionResult<ScheduleBooking>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = createQuickBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте заполнение полей',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const data = parsed.data;

  try {
    const outcome = await sql.begin<QuickBookingTxOutcome>(async (tx) => {
      const userRes = await getUserForBookingById(user.id, { lock: true }, tx);
      if (!userRes.success) return { status: 'db_error', error: userRes.error };
      if (!userRes.data) return { status: 'user_not_found' };
      const master = userRes.data;

      const locRes = await getActiveLocationById(data.locationId, user.id, tx);
      if (!locRes.success) return { status: 'db_error', error: locRes.error };
      if (!locRes.data) return { status: 'location_not_found' };
      const location = locRes.data;

      const srvRes = await getActiveServicesByIds(user.id, data.serviceIds, tx);
      if (!srvRes.success) return { status: 'db_error', error: srvRes.error };
      if (srvRes.data.length !== data.serviceIds.length) {
        return { status: 'services_unavailable' };
      }

      const dateWindow = getBookingDateWindow(location.timezone);
      if (!isDateWithinHorizon(data.bookingDate, dateWindow)) {
        return { status: 'out_of_horizon' };
      }

      const totalDurationMinutes = srvRes.data.reduce((s, x) => s + x.durationMinutes, 0);
      const totalPrice = srvRes.data.reduce((s, x) => s + x.price, 0);
      const endMinutes = data.startMinutes + totalDurationMinutes;

      const [bookingsRes, timeOffsRes] = await Promise.all([
        getActiveBookingIntervalsForDate(user.id, data.bookingDate, { lock: true }, tx),
        getTimeOffsForDate(user.id, data.bookingDate, tx),
      ]);
      if (!bookingsRes.success) return { status: 'db_error', error: bookingsRes.error };
      if (!timeOffsRes.success) return { status: 'db_error', error: timeOffsRes.error };

      const availableSlots = computeAvailableSlots({
        bookingDate: data.bookingDate,
        schedule: normalizeWeeklySchedule(master.schedule),
        slotStepMinutes: master.slotStepMinutes,
        bufferMinutes: master.bufferMinutes,
        totalDurationMinutes,
        activeBookings: bookingsRes.data,
        timeOffs: timeOffsRes.data,
        dateWindow,
      });

      if (!availableSlots.includes(data.startMinutes) || endMinutes > 1440) {
        return { status: 'slot_unavailable' };
      }

      const servicesSnapshot: BookedServiceSnapshot[] = srvRes.data.map((s) => ({
        id: s.id,
        title: s.title,
        price: s.price,
        durationMinutes: s.durationMinutes,
      }));

      const createdRes = await createBooking(
        {
          bookingCode: `BK-${randomBytes(4).toString('hex').toUpperCase()}`,
          status: 'confirmed',
          bookingDate: data.bookingDate,
          startMinutes: data.startMinutes,
          endMinutes,
          totalDurationMinutes,
          totalPrice,
          userIdSnapshot: master.id,
          userNameSnapshot: master.fullName,
          locationIdSnapshot: location.id,
          locationTitleSnapshot: location.title,
          locationAddressSnapshot: location.address,
          locationTimezoneSnapshot: location.timezone,
          servicesSnapshot,
          clientName: data.clientName,
          clientPhone: data.clientPhone,
          clientEmail: null,
          clientComment: data.clientComment,
        },
        tx
      );

      if (!createdRes.success) return { status: 'db_error', error: createdRes.error };
      return { status: 'ok', booking: createdRes.data };
    });

    switch (outcome.status) {
      case 'user_not_found':
        return { success: false, error: 'Пользователь не найден' };
      case 'location_not_found':
        return { success: false, error: 'Выбранная локация недоступна' };
      case 'services_unavailable':
        return { success: false, error: 'Выбранные услуги недоступны' };
      case 'out_of_horizon':
        return { success: false, error: 'Запись доступна только на ближайшие 30 дней' };
      case 'slot_unavailable':
        return { success: false, error: 'Выбранное время уже занято' };
      case 'db_error':
        return { success: false, error: outcome.error };
      case 'ok':
        updateTag('public-booking-slots');
        revalidatePath('/admin/schedule');
        return { success: true, data: outcome.booking };
    }
  } catch (error) {
    console.error('createQuickBookingAction error:', error);
    return { success: false, error: 'Не удалось создать запись' };
  }
}
