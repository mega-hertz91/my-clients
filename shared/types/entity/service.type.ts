import { z } from 'zod';
import { UUIDSchema, durationSchema, moneySchema } from '../common.type';

/**
 * Каноническая схема сущности Service (таблица services в БД) — единый источник правды.
 */
export const serviceSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  title: z.string().min(2).max(120),
  description: z.string().max(1000).nullable(),
  price: moneySchema,
  durationMinutes: durationSchema,
  /** Порядок сортировки в списке услуг */
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export type Service = z.infer<typeof serviceSchema>;

export const upsertServiceSchema = serviceSchema
  .omit({ id: true, createdAt: true })
  .extend({
    title: z.string().trim().min(2, 'Введите название услуги').max(120),
    description: z.string().trim().max(1000).nullable().optional(),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  });

export type UpsertServiceInput = z.infer<typeof upsertServiceSchema>;
