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

export type BookingStatus = keyof typeof BOOKING_STATUSES;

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
  status: z.enum(BOOKING_STATUSES_ARRAY),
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

export const bookingListSchema = z.array(bookingSchema);

export type Booking = z.infer<typeof bookingSchema>;
export type BookingList = z.infer<typeof bookingListSchema>;
