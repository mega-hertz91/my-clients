import { z } from 'zod';
import { isoDateSchema, minutesSchema, UUIDSchema } from '../common.type';

/**
 * Схема отгула / исключения графика (таблица time_offs).
 * Перекрывает базовое расписание и обеды мастера.
 */
export const timeOffSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  isFullDay: z.boolean(),
  startMinutes: minutesSchema.nullable(),
  endMinutes: z.number().int().min(1).max(1440).nullable(),
  reason: z.string().max(255).nullable(),
  createdAt: z.date(),
});

export type TimeOff = z.infer<typeof timeOffSchema>;

/**
 * Схема создания отгула / исключения графика.
 */
export const createTimeOffSchema = z
  .object({
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    isFullDay: z.boolean(),
    startMinutes: minutesSchema.nullable().default(null),
    endMinutes: z.number().int().min(1).max(1440).nullable().default(null),
    reason: z
      .string()
      .trim()
      .max(255, 'Причина не должна превышать 255 символов')
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.endDate < data.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'Дата окончания не может быть раньше даты начала',
      });
    }

    if (!data.isFullDay) {
      if (data.startDate !== data.endDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['endDate'],
          message: 'Частичный отгул можно указать только на один день',
        });
      }
      if (data.startMinutes === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['startMinutes'],
          message: 'Укажите время начала отгула',
        });
      }
      if (data.endMinutes === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['endMinutes'],
          message: 'Укажите время окончания отгула',
        });
      }
      if (
        data.startMinutes !== null &&
        data.endMinutes !== null &&
        data.endMinutes <= data.startMinutes
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['endMinutes'],
          message: 'Время окончания должно быть позже времени начала',
        });
      }
    }
  });

export type CreateTimeOffInput = z.infer<typeof createTimeOffSchema>;
