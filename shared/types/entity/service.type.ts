import { z } from 'zod';
import { UUID, DurationMinutes, MoneyAmount, durationSchema, moneySchema } from '../common.type';

export interface Service {
  id: UUID;
  masterId: UUID;
  title: string;
  description: string | null;
  price: MoneyAmount;
  durationMinutes: DurationMinutes;
  /** Порядок сортировки в списке услуг */
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
}

export const upsertServiceSchema = z.object({
  masterId: z.string().uuid(),
  title: z.string().min(2, 'Введите название услуги').max(120),
  description: z.string().max(1000).nullable().optional(),
  price: moneySchema,
  durationMinutes: durationSchema,
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export type UpsertServiceInput = z.infer<typeof upsertServiceSchema>;
