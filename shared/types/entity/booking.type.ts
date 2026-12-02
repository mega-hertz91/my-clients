import { z } from 'zod';
import {
  UUID,
  ISODateString,
  MinutesFromMidnight,
  DurationMinutes,
  MoneyAmount,
  isoDateSchema,
  minutesSchema,
  durationSchema,
  moneySchema,
} from '../common.type';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Слепок одной услуги внутри записи (хранится в JSONB массиве servicesSnapshot) */
export const bookedServiceSnapshotSchema = z.object({
  /** Исходный ID услуги (только для аналитики, без FK) */
  originalServiceId: z.string().uuid(),
  title: z.string(),
  price: moneySchema,
  durationMinutes: durationSchema,
});

export type BookedServiceSnapshot = z.infer<typeof bookedServiceSnapshotSchema>;

/** Полная запись (временной слепок бронирования) */
export interface Booking {
  id: UUID;
  /** Короткий читаемый номер записи для клиента (например, 'BK-4912') */
  bookingCode: string;
  status: BookingStatus;

  // --- Дата и время (в integer минутах от 00:00 в часовом поясе локации) ---
  bookingDate: ISODateString;
  startMinutes: MinutesFromMidnight;
  endMinutes: MinutesFromMidnight;
  totalDurationMinutes: DurationMinutes;
  totalPrice: MoneyAmount;

  // --- Слепок мастера (без FK) ---
  masterIdSnapshot: UUID;
  masterNameSnapshot: string;

  // --- Слепок локации (без FK) ---
  locationIdSnapshot: UUID;
  locationTitleSnapshot: string;
  locationAddressSnapshot: string;
  locationTimezoneSnapshot: string;

  // --- Слепок выбранных услуг (JSONB) ---
  servicesSnapshot: BookedServiceSnapshot[];

  // --- Данные клиента ---
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  clientComment: string | null;

  createdAt: Date;
  updatedAt: Date;
}

/** Входные данные от клиента при создании бронирования */
export const createBookingInputSchema = z.object({
  masterId: z.string().uuid(),
  locationId: z.string().uuid(),
  serviceIds: z.array(z.string().uuid()).min(1, 'Выберите хотя бы одну услугу'),
  bookingDate: isoDateSchema,
  startMinutes: minutesSchema,
  clientName: z.string().min(2, 'Введите ваше имя').max(100),
  clientPhone: z.string().min(6, 'Введите корректный телефон').max(25),
  clientEmail: z.string().email('Некорректный email').nullable().optional(),
  clientComment: z.string().max(500).nullable().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingInputSchema>;
