import { z } from 'zod';

/** UUID строки */
export type UUID = string;

/** Дата в формате YYYY-MM-DD (например, '2026-12-01') */
export type ISODateString = string;

/** Время в минутах от начала дня (0 - 1439). Например: 09:30 -> 570 */
export type MinutesFromMidnight = number;

/** Длительность в минутах (например, 45 или 90) */
export type DurationMinutes = number;

/** Стоимость в минимальных единицах валюты (копейки/центы) или целых рублях */
export type MoneyAmount = number;

/** Стандартный ответ всех Server Actions */
export type ActionResult<T = unknown> =
  | { success: true; data?: T, message?: string }
  | { success: false; errors?: Record<string, string[]>, message?: string };

// Переиспользуемые Zod-примитивы
export const minutesSchema = z.number().int().min(0).max(1439);
export const durationSchema = z.number().int().min(5).max(1440);
export const moneySchema = z.number().int().min(0);
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат даты YYYY-MM-DD');
