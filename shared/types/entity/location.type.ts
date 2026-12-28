import { z } from 'zod';
import { UUIDSchema } from '../common.type';

export const LOCATION_TIMEZONES = [
  { value: 'Europe/Kaliningrad', label: 'Калининград (UTC+2)' },
  { value: 'Europe/Moscow', label: 'Москва (UTC+3)' },
  { value: 'Europe/Samara', label: 'Самара / Ижевск (UTC+4)' },
  { value: 'Asia/Yekaterinburg', label: 'Екатеринбург (UTC+5)' },
  { value: 'Asia/Omsk', label: 'Омск (UTC+6)' },
  { value: 'Asia/Krasnoyarsk', label: 'Красноярск / Новосибирск (UTC+7)' },
  { value: 'Asia/Irkutsk', label: 'Иркутск (UTC+8)' },
  { value: 'Asia/Yakutsk', label: 'Якутск (UTC+9)' },
  { value: 'Asia/Vladivostok', label: 'Владивосток (UTC+10)' },
  { value: 'UTC', label: 'UTC (UTC+0)' },
] as const;

export const locationSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  title: z.string().min(2).max(100),
  address: z.string().min(5).max(255),
  description: z.string().max(1000).nullable(),
  timezone: z.string().min(3).max(64),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export type Location = z.infer<typeof locationSchema>;

export const createLocationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Укажите название локации (минимум 2 символа)')
    .max(100, 'Название не должно превышать 100 символов'),
  address: z
    .string()
    .trim()
    .min(5, 'Укажите адрес (минимум 5 символов)')
    .max(255, 'Адрес не должен превышать 255 символов'),
  description: z
    .string()
    .trim()
    .max(1000, 'Описание не должно превышать 1000 символов')
    .transform((v) => (v.length > 0 ? v : null))
    .nullable()
    .optional()
    .default(null),
  timezone: z
    .string()
    .trim()
    .min(3, 'Выберите часовой пояс')
    .max(64, 'Некорректный часовой пояс')
    .default('Europe/Samara'),
  isActive: z.boolean().default(true),
});

export type CreateLocationInput = z.infer<typeof createLocationSchema>;

export const updateLocationSchema = createLocationSchema.extend({
  id: UUIDSchema,
});

export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;

export const deleteLocationSchema = z.object({
  id: UUIDSchema,
});

export type DeleteLocationInput = z.infer<typeof deleteLocationSchema>;
