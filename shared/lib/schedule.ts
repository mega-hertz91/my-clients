import { z } from 'zod';
import { userScheduleSchema, type UserSchedule } from '@/shared/types';

export const DEFAULT_WEEK_SCHEDULE: UserSchedule[] = [
  { dayOfWeek: 1, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 2, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 3, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 4, isWorking: true, startMinutes: 540, endMinutes: 1080, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 5, isWorking: true, startMinutes: 540, endMinutes: 1020, breakStartMinutes: 780, breakEndMinutes: 840 },
  { dayOfWeek: 6, isWorking: false, startMinutes: 600, endMinutes: 960, breakStartMinutes: null, breakEndMinutes: null },
  { dayOfWeek: 7, isWorking: false, startMinutes: 600, endMinutes: 960, breakStartMinutes: null, breakEndMinutes: null },
];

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

  return DEFAULT_WEEK_SCHEDULE.map(
    (fallback) => byDay.get(fallback.dayOfWeek) ?? fallback
  );
}
