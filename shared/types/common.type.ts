import { z } from 'zod';

// Переиспользуемые Zod-примитивы
export const UUIDSchema = z.uuid();
export const minutesSchema = z.number().int().min(0).max(1439);
export const durationSchema = z.number().int().min(5).max(1440);
export const moneySchema = z.number().int().min(0);
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат даты YYYY-MM-DD');

/** UUID строки */
export type UUID = z.infer<typeof UUIDSchema>;

/** Дата в формате YYYY-MM-DD (например, '2026-12-01') */
export type ISODateString = z.infer<typeof isoDateSchema>;

/** Время в минутах от начала дня (0 - 1439). Например: 09:30 -> 570 */
export type MinutesFromMidnight = z.infer<typeof minutesSchema>;

/** Длительность в минутах (например, 45 или 90) */
export type DurationMinutes = z.infer<typeof durationSchema>;

/** Стоимость в минимальных единицах валюты (копейки/центы) или целых рублях */
export type MoneyAmount = z.infer<typeof moneySchema>;

/** Стандартный ответ всех Server Actions */
export type ActionResult<T = unknown> =
  | { success: true; data?: T, message?: string }
  | { success: false; errors?: Record<string, string[]>, message?: string };
