import { z } from 'zod';
import {
  userScheduleSchema,
  UUIDSchema,
  type UserSchedule,
} from '@/shared/types';

export const DAY_OF_WEEK_LABELS: Record<
  number,
  { short: string; full: string }
> = {
  1: { short: 'Пн', full: 'Понедельник' },
  2: { short: 'Вт', full: 'Вторник' },
  3: { short: 'Ср', full: 'Среда' },
  4: { short: 'Чт', full: 'Четверг' },
  5: { short: 'Пт', full: 'Пятница' },
  6: { short: 'Сб', full: 'Суббота' },
  7: { short: 'Вс', full: 'Воскресенье' },
};

export const DEFAULT_WEEK_SCHEDULE: UserSchedule[] = [
  { dayOfWeek: 1, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 2, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 3, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 4, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 5, isWorking: true, startMinutes: 540, endMinutes: 1020, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 6, isWorking: false, startMinutes: 600, endMinutes: 960, breakStartMinutes: null, breakEndMinutes: null },
  { dayOfWeek: 7, isWorking: false, startMinutes: 600, endMinutes: 960, breakStartMinutes: null, breakEndMinutes: null },
];

/**
 * Схема одного рабочего дня с проверкой границ рабочего времени и обеда.
 */
export const workDayScheduleValidatedSchema = userScheduleSchema.superRefine(
  (day, ctx) => {
    if (!day.isWorking) return;

    if (day.endMinutes <= day.startMinutes) {
      ctx.addIssue({
        code: 'custom',
        path: ['endMinutes'],
        message: 'Конец рабочего дня должен быть позже начала',
      });
    }

    const hasBreakStart = day.breakStartMinutes !== null;
    const hasBreakEnd = day.breakEndMinutes !== null;

    if (hasBreakStart !== hasBreakEnd) {
      ctx.addIssue({
        code: 'custom',
        path: [hasBreakStart ? 'breakEndMinutes' : 'breakStartMinutes'],
        message: 'Укажите начало и окончание перерыва',
      });
      return;
    }

    if (day.breakStartMinutes !== null && day.breakEndMinutes !== null) {
      if (day.breakEndMinutes <= day.breakStartMinutes) {
        ctx.addIssue({
          code: 'custom',
          path: ['breakEndMinutes'],
          message: 'Конец перерыва должен быть позже начала',
        });
      }
      if (
        day.breakStartMinutes < day.startMinutes ||
        day.breakEndMinutes > day.endMinutes
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['breakStartMinutes'],
          message: 'Перерыв должен быть внутри рабочего дня',
        });
      }
    }
  }
);

/**
 * Схема обновления недельного расписания (ровно 7 уникальных дней 1..7).
 */
export const updateWeeklyScheduleSchema = z.object({
  schedule: z
    .array(workDayScheduleValidatedSchema)
    .length(7, 'Расписание должно содержать ровно 7 дней')
    .refine(
      (days) => new Set(days.map((d) => d.dayOfWeek)).size === 7,
      'Дни недели не должны дублироваться'
    ),
});

export type UpdateWeeklyScheduleInput = z.infer<typeof updateWeeklyScheduleSchema>;

/**
 * Схема удаления отгула по ID.
 */
export const deleteTimeOffSchema = z.object({
  id: UUIDSchema,
});

export type DeleteTimeOffInput = z.infer<typeof deleteTimeOffSchema>;

/**
 * Схема строки, возвращаемой из таблицы users при чтении графика.
 */
export interface UserScheduleRow {
  schedule: unknown;
}

const rawScheduleItemSchema = z.object({
  dayOfWeek: z.unknown().optional(),
  day: z.unknown().optional(),
  isWorking: z.unknown().optional(),
  startMinutes: z.unknown().optional(),
  endMinutes: z.unknown().optional(),
  breakStartMinutes: z.unknown().optional(),
  breakEndMinutes: z.unknown().optional(),
});

/**
 * Нормализация сырого JSONB из users.schedule к полному массиву из 7 дней (1..7).
 * Поддерживает legacy-ключ `day` помимо `dayOfWeek`.
 */
export function normalizeWeeklySchedule(raw: unknown): UserSchedule[] {
  const byDay = new Map<number, UserSchedule>();

  if (Array.isArray(raw)) {
    for (const item of raw) {
      const rawParsed = rawScheduleItemSchema.safeParse(item);
      if (!rawParsed.success) continue;
      const record = rawParsed.data;
      const candidate = {
        dayOfWeek: record.dayOfWeek ?? record.day,
        isWorking: record.isWorking,
        startMinutes: record.startMinutes,
        endMinutes: record.endMinutes,
        breakStartMinutes: record.breakStartMinutes ?? null,
        breakEndMinutes: record.breakEndMinutes ?? null,
      };
      const parsed = userScheduleSchema.safeParse(candidate);
      if (parsed.success) {
        byDay.set(parsed.data.dayOfWeek, parsed.data);
      }
    }
  }

  return DEFAULT_WEEK_SCHEDULE.map((fallback) => byDay.get(fallback.dayOfWeek) ?? fallback);
}

/**
 * Конвертация минут от полуночи (540) в строку формата "HH:mm" ("09:00").
 */
export function minutesToTimeString(minutes: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.trunc(minutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/**
 * Конвертация строки "HH:mm" в минуты от полуночи. Возвращает null для невалидной строки.
 */
export function timeStringToMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}
