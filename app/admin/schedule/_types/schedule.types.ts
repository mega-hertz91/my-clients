import { z } from 'zod';
import { isoDateSchema, minutesSchema } from '@/shared/types/common.type';
import type { Booking } from '@/shared/types/entity/booking.type';

export const createBookingActionSchema = z.object({
  clientName: z.string().min(2, 'Имя должно содержать не менее 2 символов').max(100),
  clientPhone: z.string().min(6, 'Введите корректный номер телефона').max(25),
  clientEmail: z.string().email('Некорректный email').nullable().optional(),
  clientComment: z.string().max(500).nullable().optional(),
  bookingDate: isoDateSchema,
  startMinutes: minutesSchema,
  serviceTitle: z.string().min(1, 'Укажите название услуги').default('Мужская стрижка'),
  durationMinutes: z.number().int().min(15).max(480).default(60),
  price: z.number().int().min(0).default(2500),
});

export type CreateBookingActionInput = z.infer<typeof createBookingActionSchema>;

export const updateBookingActionSchema = z.object({
  id: z.string().uuid('Некорректный ID записи'),
  bookingDate: isoDateSchema.optional(),
  startMinutes: minutesSchema.optional(),
  clientName: z.string().min(2).max(100).optional(),
  clientPhone: z.string().min(6).max(25).optional(),
  clientComment: z.string().max(500).nullable().optional(),
});

export type UpdateBookingActionInput = z.infer<typeof updateBookingActionSchema>;

export const cancelBookingActionSchema = z.object({
  id: z.string().uuid('Некорректный ID записи'),
  reason: z.string().max(500).optional(),
});

export type CancelBookingActionInput = z.infer<typeof cancelBookingActionSchema>;

export interface DayGroup {
  date: string;
  dateLabel: string;
  weekdayLabel: string;
  isToday: boolean;
  bookings: Booking[];
}
