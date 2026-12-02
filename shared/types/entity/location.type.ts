import { z } from 'zod';
import { UUID } from '../common.type';

export interface Location {
  id: UUID;
  masterId: UUID;
  title: string;
  address: string;
  /** Описание: как пройти, этаж, код домофона, парковка */
  description: string | null;
  /** IANA часовой пояс, например 'Europe/Samara' */
  timezone: string;
  isActive: boolean;
  createdAt: Date;
}

export const upsertLocationSchema = z.object({
  masterId: z.string().uuid(),
  title: z.string().min(2, 'Укажите название локации').max(100),
  address: z.string().min(5, 'Укажите адрес').max(255),
  description: z.string().max(1000).nullable().optional(),
  timezone: z.string().min(3, 'Выберите часовой пояс').default('Europe/Moscow'),
  isActive: z.boolean().default(true),
});

export type UpsertLocationInput = z.infer<typeof upsertLocationSchema>;
