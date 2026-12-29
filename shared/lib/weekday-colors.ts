export interface WeekdayColorClasses {
  badge: string;
  dot: string;
  text: string;
}

const WEEKDAY_COLORS: Record<number, WeekdayColorClasses> = {
  1: { badge: 'bg-day-1-bg text-day-1', dot: 'bg-day-1', text: 'text-day-1' },
  2: { badge: 'bg-day-2-bg text-day-2', dot: 'bg-day-2', text: 'text-day-2' },
  3: { badge: 'bg-day-3-bg text-day-3', dot: 'bg-day-3', text: 'text-day-3' },
  4: { badge: 'bg-day-4-bg text-day-4', dot: 'bg-day-4', text: 'text-day-4' },
  5: { badge: 'bg-day-5-bg text-day-5', dot: 'bg-day-5', text: 'text-day-5' },
  6: { badge: 'bg-day-6-bg text-day-6', dot: 'bg-day-6', text: 'text-day-6' },
  7: { badge: 'bg-day-7-bg text-day-7', dot: 'bg-day-7', text: 'text-day-7' },
};

/**
 * Семантические классы цвета дня недели (ISO: 1=Пн .. 7=Вс).
 */
export function getWeekdayColorClasses(dayOfWeek: number): WeekdayColorClasses {
  return WEEKDAY_COLORS[dayOfWeek] ?? WEEKDAY_COLORS[1];
}
