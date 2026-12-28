import { z } from 'zod';
import { isoDateSchema, minutesSchema, UUIDSchema } from '@/shared/types/common.type';
import {
  scheduleBookingSchema,
  scheduleDayGroupSchema,
  type ScheduleBooking,
  type ScheduleDayGroup,
} from '@/shared/types/entity/booking.type';
import type { FormSchema } from '@/shared/types/form.type';

export {
  scheduleBookingSchema,
  scheduleDayGroupSchema,
  type ScheduleBooking,
  type ScheduleDayGroup,
};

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

export const getScheduleDaysInputSchema = z.object({
  cursorDate: isoDateSchema.nullable().optional(),
  limit: z.number().int().min(1).max(30).default(7),
});

export type GetScheduleDaysInput = z.infer<typeof getScheduleDaysInputSchema>;

export interface SchedulePageData {
  groups: ScheduleDayGroup[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface DayGroup {
  date: string;
  dateLabel: string;
  weekdayLabel: string;
  isToday: boolean;
  bookings: ScheduleBooking[];
}

/**
 * Схема формы редактирования записи (с meta() для генерации через <Form />).
 */
export const editBookingFormSchema = z.object({
  id: UUIDSchema.meta({
    label: 'ID записи',
    type: 'text',
  }),
  bookingDate: isoDateSchema.meta({
    label: 'Дата записи',
    placeholder: 'YYYY-MM-DD',
    type: 'text',
  }),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Формат времени ЧЧ:ММ')
    .meta({
      label: 'Время начала (ЧЧ:ММ)',
      placeholder: '09:30',
      type: 'text',
    }),
  clientName: z
    .string()
    .trim()
    .min(2, 'Имя должно содержать не менее 2 символов')
    .max(100, 'Максимум 100 символов')
    .meta({
      label: 'Имя клиента',
      placeholder: 'Иван Иванов',
      type: 'text',
    }),
  clientPhone: z
    .string()
    .trim()
    .min(6, 'Введите корректный номер телефона')
    .max(25, 'Максимум 25 символов')
    .meta({
      label: 'Телефон',
      placeholder: '+7 999 000-11-22',
      type: 'text',
    }),
  clientComment: z
    .string()
    .trim()
    .max(500, 'Максимум 500 символов')
    .transform((value) => (value.length > 0 ? value : null))
    .nullable()
    .meta({
      label: 'Комментарий',
      placeholder: 'Пожелания клиента',
      type: 'textarea',
    }),
});

export type EditBookingFormInput = z.infer<typeof editBookingFormSchema>;

/**
 * Публичная часть формы (без скрытого id, который передаётся в action из виджета).
 */
export const editBookingVisibleSchema = editBookingFormSchema.omit({ id: true });
export type EditBookingVisibleInput = z.infer<typeof editBookingVisibleSchema>;

export const editBookingFormConfig: FormSchema<typeof editBookingVisibleSchema> = {
  id: 'edit-booking-form',
  title: 'Редактирование записи',
  validationSchema: editBookingVisibleSchema,
  submitLabel: 'Сохранить изменения',
};

export function formatMinutesToHHMM(minutes: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.trunc(minutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function parseHHMMToMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function removeBookingFromGroups(
  groups: ScheduleDayGroup[],
  bookingId: string
): ScheduleDayGroup[] {
  return groups
    .map((group) => {
      const bookings = group.bookings.filter((b) => b.id !== bookingId);
      return { ...group, bookings, totalCount: bookings.length };
    })
    .filter((group) => group.bookings.length > 0);
}

export function upsertBookingInGroups(
  groups: ScheduleDayGroup[],
  updated: ScheduleBooking
): ScheduleDayGroup[] {
  const withoutOld = removeBookingFromGroups(groups, updated.id);
  const existingIndex = withoutOld.findIndex((g) => g.date === updated.bookingDate);
  if (existingIndex === -1) return withoutOld;

  return withoutOld.map((group, idx) => {
    if (idx !== existingIndex) return group;
    const bookings = [...group.bookings, updated].sort(
      (a, b) => a.startMinutes - b.startMinutes
    );
    return { ...group, bookings, totalCount: bookings.length };
  });
}
