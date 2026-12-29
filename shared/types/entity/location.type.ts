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
  createdAt: z.date(),
});

export const locationListSchema = locationSchema.array();

export type Location = z.infer<typeof locationSchema>;
export type LocationList = z.infer<typeof locationListSchema>;

export const createLocationSchema = locationSchema.omit({
  id: true, // auto-generated
  userId: true, // server action will set userId
});

export type CreateLocationInput = z.infer<typeof createLocationSchema>;

export const updateLocationSchema = locationSchema.omit({
  userId: true // params for server action
});

export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;

export const deleteLocationSchema = locationSchema.pick({
  id: true,
  userId: true, // params for server action
});

export type DeleteLocationInput = z.infer<typeof deleteLocationSchema>;
