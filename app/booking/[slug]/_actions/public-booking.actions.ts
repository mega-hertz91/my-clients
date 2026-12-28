'use server';

import { randomBytes } from 'node:crypto';
import { cacheTag, revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import {
  createBooking,
  getActiveBookingIntervalsForDate,
  getActiveLocationById,
  getActiveServicesByIds,
  getActiveUserBySlug,
  getActiveUserForBookingBySlug,
  getLocationsByUserId,
  getServicesByUserId,
  getTimeOffsForDate,
  getUpcomingTimeOffsByUserId,
  sql,
} from '@/shared/db';
import { normalizeWeeklySchedule } from '@/shared/lib/schedule';
import { getFieldErrors } from '@/shared/lib/utils';
import type { ActionResult, BookedServiceSnapshot } from '@/shared/types';
import {
  computeAvailableSlots,
  createPublicBookingSchema,
  getAvailableSlotsInputSchema,
  getBookingDateWindow,
  isDateWithinHorizon,
  publicBookingConfirmationSchema,
  publicLocationSchema,
  publicMasterSchema,
  publicServiceSchema,
  publicTimeOffSummarySchema,
  type AvailableSlotsResult,
  type PublicBookingConfirmation,
  type PublicMasterPageData,
} from '../_types';

type BookingTxOutcome =
  | { status: 'master_not_found' }
  | { status: 'location_not_found' }
  | { status: 'services_unavailable' }
  | { status: 'out_of_horizon' }
  | { status: 'slot_unavailable' }
  | { status: 'db_error'; error: string }
  | { status: 'ok'; confirmation: PublicBookingConfirmation };

const slugSchema = z.string().trim().min(2).max(50);

function generateBookingCode(): string {
  return `BK-${randomBytes(4).toString('hex').toUpperCase()}`;
}

async function getCachedPublicMasterData(
  slug: string
): Promise<ActionResult<PublicMasterPageData | null>> {
  'use cache';

  cacheTag('public-booking-master', `public-master-${slug}`);

  const masterRes = await getActiveUserBySlug(slug);
  if (!masterRes.success) return masterRes;
  if (!masterRes.data) return { success: true, data: null };

  const parsedMaster = publicMasterSchema.safeParse(masterRes.data);
  if (!parsedMaster.success) {
    return { success: false, error: 'Некорректные данные профиля мастера' };
  }

  const master = parsedMaster.data;

  const [locationsRes, servicesRes, timeOffsRes] = await Promise.all([
    getLocationsByUserId(master.id, { activeOnly: true }),
    getServicesByUserId(master.id, { activeOnly: true }),
    getUpcomingTimeOffsByUserId(master.id, 32),
  ]);

  if (!locationsRes.success) return locationsRes;
  if (!servicesRes.success) return servicesRes;
  if (!timeOffsRes.success) return timeOffsRes;

  const locations = publicLocationSchema.array().safeParse(locationsRes.data);
  const services = publicServiceSchema.array().safeParse(servicesRes.data);
  const timeOffs = publicTimeOffSummarySchema.array().safeParse(timeOffsRes.data);

  if (!locations.success || !services.success || !timeOffs.success) {
    return { success: false, error: 'Ошибка подготовки данных для записи' };
  }

  return {
    success: true,
    data: {
      master,
      locations: locations.data,
      services: services.data,
      timeOffs: timeOffs.data,
    },
  };
}

export async function getPublicMasterDataAction(
  rawSlug: string
): Promise<ActionResult<PublicMasterPageData | null>> {
  const parsedSlug = slugSchema.safeParse(rawSlug);
  if (!parsedSlug.success) return { success: true, data: null };

  return getCachedPublicMasterData(parsedSlug.data);
}

async function getCachedDayAvailability(
  masterId: string,
  bookingDate: string
) {
  'use cache';

  cacheTag(
    'public-booking-slots',
    `public-slots-${masterId}`,
    `public-slots-${masterId}-${bookingDate}`
  );

  const [bookingsRes, timeOffsRes] = await Promise.all([
    getActiveBookingIntervalsForDate(masterId, bookingDate),
    getTimeOffsForDate(masterId, bookingDate),
  ]);

  if (!bookingsRes.success) return bookingsRes;
  if (!timeOffsRes.success) return timeOffsRes;

  return {
    success: true as const,
    data: {
      activeBookings: bookingsRes.data,
      timeOffs: timeOffsRes.data,
    },
  };
}

async function getCachedMasterAndBookingContext(
  masterSlug: string,
  locationId: string,
  serviceIds: string[]
) {
  'use cache';

  cacheTag('public-booking-master', `public-master-${masterSlug}`);

  const masterRes = await getActiveUserForBookingBySlug(masterSlug);
  if (!masterRes.success) return masterRes;
  if (!masterRes.data) return { success: false as const, error: 'Мастер не найден' };

  const master = masterRes.data;
  const [locationRes, servicesRes] = await Promise.all([
    getActiveLocationById(locationId, master.id),
    getActiveServicesByIds(master.id, serviceIds),
  ]);

  if (!locationRes.success) return locationRes;
  if (!locationRes.data) {
    return { success: false as const, error: 'Выбранная локация недоступна' };
  }
  if (!servicesRes.success) return servicesRes;
  if (servicesRes.data.length !== serviceIds.length) {
    return {
      success: false as const,
      error: 'Одна или несколько выбранных услуг недоступны',
    };
  }

  return {
    success: true as const,
    data: {
      master,
      location: locationRes.data,
      services: servicesRes.data,
    },
  };
}

export async function getAvailableSlotsAction(
  input: unknown
): Promise<ActionResult<AvailableSlotsResult>> {
  const parsed = getAvailableSlotsInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Некорректные параметры поиска слотов',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const { masterSlug, locationId, serviceIds, bookingDate } = parsed.data;
  const sortedServiceIds = [...serviceIds].sort();

  const ctxRes = await getCachedMasterAndBookingContext(
    masterSlug,
    locationId,
    sortedServiceIds
  );
  if (!ctxRes.success) return ctxRes;

  const { master, location, services } = ctxRes.data;
  const dateWindow = getBookingDateWindow(location.timezone);
  if (!isDateWithinHorizon(bookingDate, dateWindow)) {
    return { success: false, error: 'Запись доступна только на ближайшие 30 дней' };
  }

  const totalDurationMinutes = services.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );
  const totalPrice = services.reduce((sum, s) => sum + s.price, 0);

  const availabilityRes = await getCachedDayAvailability(master.id, bookingDate);
  if (!availabilityRes.success) return availabilityRes;

  const slots = computeAvailableSlots({
    bookingDate,
    schedule: normalizeWeeklySchedule(master.schedule),
    slotStepMinutes: master.slotStepMinutes,
    bufferMinutes: master.bufferMinutes,
    totalDurationMinutes,
    activeBookings: availabilityRes.data.activeBookings,
    timeOffs: availabilityRes.data.timeOffs,
    dateWindow,
  });

  return {
    success: true,
    data: {
      bookingDate,
      timezone: location.timezone,
      slots,
      totalDurationMinutes,
      totalPrice,
    },
  };
}

export async function createPublicBookingAction(
  input: unknown
): Promise<ActionResult<PublicBookingConfirmation>> {
  const parsed = createPublicBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте заполнение формы записи',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const data = parsed.data;

  try {
    const outcome = await sql.begin<BookingTxOutcome>(async (tx) => {
      const masterRes = await getActiveUserForBookingBySlug(
        data.masterSlug,
        { lock: true },
        tx
      );
      if (!masterRes.success) return { status: 'db_error', error: masterRes.error };
      if (!masterRes.data) return { status: 'master_not_found' };
      const master = masterRes.data;

      const locationRes = await getActiveLocationById(data.locationId, master.id, tx);
      if (!locationRes.success) return { status: 'db_error', error: locationRes.error };
      if (!locationRes.data) return { status: 'location_not_found' };
      const location = locationRes.data;

      const servicesRes = await getActiveServicesByIds(master.id, data.serviceIds, tx);
      if (!servicesRes.success) return { status: 'db_error', error: servicesRes.error };
      if (servicesRes.data.length !== data.serviceIds.length) {
        return { status: 'services_unavailable' };
      }

      const dateWindow = getBookingDateWindow(location.timezone);
      if (!isDateWithinHorizon(data.bookingDate, dateWindow)) {
        return { status: 'out_of_horizon' };
      }

      const totalDurationMinutes = servicesRes.data.reduce(
        (sum, s) => sum + s.durationMinutes,
        0
      );
      const totalPrice = servicesRes.data.reduce((sum, s) => sum + s.price, 0);
      const endMinutes = data.startMinutes + totalDurationMinutes;

      const bookingsRes = await getActiveBookingIntervalsForDate(
        master.id,
        data.bookingDate,
        { lock: true },
        tx
      );
      if (!bookingsRes.success) return { status: 'db_error', error: bookingsRes.error };

      const timeOffsRes = await getTimeOffsForDate(master.id, data.bookingDate, tx);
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

      const servicesSnapshot: BookedServiceSnapshot[] = servicesRes.data.map((s) => ({
        id: s.id,
        title: s.title,
        price: s.price,
        durationMinutes: s.durationMinutes,
      }));

      const createdRes = await createBooking(
        {
          bookingCode: generateBookingCode(),
          status: 'pending',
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
          clientEmail: data.clientEmail,
          clientComment: data.clientComment,
        },
        tx
      );

      if (!createdRes.success) return { status: 'db_error', error: createdRes.error };

      const parsedConfirmation = publicBookingConfirmationSchema.safeParse({
        bookingCode: createdRes.data.bookingCode,
        status: 'pending',
        bookingDate: data.bookingDate,
        startMinutes: data.startMinutes,
        endMinutes,
        totalDurationMinutes,
        totalPrice,
        masterName: master.fullName,
        locationTitle: location.title,
        locationAddress: location.address,
        locationTimezone: location.timezone,
        services: servicesSnapshot,
      });

      if (!parsedConfirmation.success) {
        return { status: 'db_error', error: 'Ошибка валидации созданной заявки' };
      }

      return { status: 'ok', confirmation: parsedConfirmation.data };
    });

    switch (outcome.status) {
      case 'master_not_found':
        return { success: false, error: 'Мастер не найден' };
      case 'location_not_found':
        return { success: false, error: 'Выбранная локация недоступна' };
      case 'services_unavailable':
        return {
          success: false,
          error: 'Одна или несколько выбранных услуг больше недоступны',
        };
      case 'out_of_horizon':
        return {
          success: false,
          error: 'Запись доступна только на ближайшие 30 дней',
        };
      case 'slot_unavailable':
        return {
          success: false,
          error: 'Выбранное время уже занято. Пожалуйста, выберите другой слот',
        };
      case 'db_error':
        return { success: false, error: outcome.error };
      case 'ok':
        updateTag('requests-list');
        updateTag('public-booking-slots');
        updateTag('public-booking-master');
        revalidatePath('/admin/requests');
        revalidatePath(`/booking/${data.masterSlug}`);
        return { success: true, data: outcome.confirmation };
    }
  } catch (error) {
    console.error('createPublicBookingAction error:', error);
    return {
      success: false,
      error: 'Не удалось оформить запись. Попробуйте ещё раз',
    };
  }
}
