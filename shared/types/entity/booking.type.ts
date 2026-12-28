import { z } from 'zod';
import {
  UUIDSchema,
  isoDateSchema,
  minutesSchema,
  durationSchema,
  moneySchema,
} from '../common.type';

/**
 * Статусы бронирования
 */
export const BOOKING_STATUSES = {
  pending: 'pending',
  confirmed: 'confirmed',
  completed: 'completed',
  cancelled: 'cancelled',
  no_show: 'no_show',
} as const;

const BOOKING_STATUSES_ARRAY = Object.values(BOOKING_STATUSES);

export const bookingStatusSchema = z.enum(BOOKING_STATUSES_ARRAY);

export type BookingStatus = z.infer<typeof bookingStatusSchema>;

/** Слепок одной услуги внутри записи (хранится в JSONB массиве servicesSnapshot) */
export const serviceSnapshotSchema = z.object({
  /** Исходный ID услуги (только для аналитики, без FK) */
  id: z.uuid(),
  title: z.string(),
  price: moneySchema,
  durationMinutes: durationSchema,
});

export type BookedServiceSnapshot = z.infer<typeof serviceSnapshotSchema>;


/** Схема коллекции Booking */
export const bookingSchema = z.object({
  id: UUIDSchema,
  bookingCode: z.string().min(3).max(20),
  status: bookingStatusSchema,
  bookingDate: isoDateSchema,
  startMinutes: minutesSchema,
  endMinutes: minutesSchema,
  totalDurationMinutes: durationSchema,
  totalPrice: moneySchema,

  userIdSnapshot: UUIDSchema,
  userNameSnapshot: z.string().min(1).max(100),

  locationIdSnapshot: UUIDSchema,
  locationTitleSnapshot: z.string().min(1).max(100),
  locationAddressSnapshot: z.string().min(1).max(200),
  locationTimezoneSnapshot: z.string().min(1).max(50),

  servicesSnapshot: z.array(serviceSnapshotSchema).min(1),

  clientName: z.string().min(1).max(100),
  clientPhone: z.string().min(5).max(25),
  clientEmail: z.email().nullable(),
  clientComment: z.string().max(500).nullable(),

  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Booking = z.infer<typeof bookingSchema>;

/*
* Схема и тип для списка бронирований
*/
export const bookingListSchema = z.array(bookingSchema);
export type BookingList = z.infer<typeof bookingListSchema>;

/**
 * Схема и тип для статусов и подсчета
 */
export const bookingStatusCountSchema = z.array(z.object({
  status: bookingStatusSchema,
  count: z.coerce.number().int().min(0),
}));

export type BookingStatusCount = z.infer<typeof bookingStatusCountSchema>;

/**
 * Бронирование, возвращаемое из json_agg в SQL (createdAt/updatedAt приходят строками).
 */
export const scheduleBookingSchema = bookingSchema.extend({
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type ScheduleBooking = z.infer<typeof scheduleBookingSchema>;

/**
 * Группа подтверждённых записей за один день, сформированная в PostgreSQL.
 */
export const scheduleDayGroupSchema = z.object({
  date: isoDateSchema,
  isToday: z.boolean(),
  totalCount: z.number().int().min(0),
  bookings: z.array(scheduleBookingSchema),
});

export type ScheduleDayGroup = z.infer<typeof scheduleDayGroupSchema>;

export const bookingIntervalSchema = bookingSchema.pick({
  id: true,
  startMinutes: true,
  endMinutes: true,
});

export type BookingInterval = z.infer<typeof bookingIntervalSchema>;

export const bookingDurationRowSchema = bookingSchema.pick({
  id: true,
  totalDurationMinutes: true,
});

export type BookingDurationRow = z.infer<typeof bookingDurationRowSchema>;

export const bookingCodeRowSchema = bookingSchema.pick({
  bookingCode: true,
});
