import { z } from 'zod';
import {
  userScheduleSchema,
  UUIDSchema,
} from '@/shared/types';
export {
  DEFAULT_WEEK_SCHEDULE,
  normalizeWeeklySchedule,
} from '@/shared/lib/schedule';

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
