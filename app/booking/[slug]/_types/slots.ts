import { addDays, format, getISODay, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toZonedTime } from 'date-fns-tz';
import type { Booking, TimeOff, UserSchedule } from '@/shared/types';
import {
  BOOKING_HORIZON_DAYS,
  type PublicTimeOffSummary,
} from './public-booking.types';

export interface BookingDateWindow {
  todayIso: string;
  maxDateIso: string;
  nowMinutes: number;
}

export interface BookingDateOption {
  dateIso: string;
  weekdayShort: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
  isDisabled: boolean;
}

export type BookedInterval = Pick<Booking, 'startMinutes' | 'endMinutes'>;

export type TimeOffInterval = Pick<
  TimeOff,
  'isFullDay' | 'startMinutes' | 'endMinutes'
>;

/**
 * Вычисляет текущую дату, верхнюю границу (+30 дней) и текущие минуты в часовом поясе локации.
 */
export function getBookingDateWindow(
  timezone: string,
  referenceDate: Date = new Date()
): BookingDateWindow {
  const safeTz = timezone || 'UTC';
  let zoned: Date;
  try {
    zoned = toZonedTime(referenceDate, safeTz);
  } catch {
    zoned = toZonedTime(referenceDate, 'UTC');
  }

  return {
    todayIso: format(zoned, 'yyyy-MM-dd'),
    maxDateIso: format(addDays(zoned, BOOKING_HORIZON_DAYS), 'yyyy-MM-dd'),
    nowMinutes: zoned.getHours() * 60 + zoned.getMinutes(),
  };
}

/**
 * Проверяет, попадает ли дата YYYY-MM-DD в допустимый 30-дневный горизонт.
 */
export function isDateWithinHorizon(
  dateIso: string,
  window: BookingDateWindow
): boolean {
  return dateIso >= window.todayIso && dateIso <= window.maxDateIso;
}

/**
 * Формирует список дат на ближайшие 30 дней с пометкой выходных и полных отгулов.
 */
export function buildDateOptions(
  timezone: string,
  schedule: UserSchedule[],
  timeOffs: PublicTimeOffSummary[]
): BookingDateOption[] {
  const { todayIso } = getBookingDateWindow(timezone);
  const start = parseISO(todayIso);
  const scheduleByDay = new Map(schedule.map((d) => [d.dayOfWeek, d]));

  const options: BookingDateOption[] = [];
  for (let offset = 0; offset <= BOOKING_HORIZON_DAYS; offset += 1) {
    const current = addDays(start, offset);
    const dateIso = format(current, 'yyyy-MM-dd');
    const dow = getISODay(current);
    const dayCfg = scheduleByDay.get(dow);

    const hasFullDayOff = timeOffs.some(
      (off) =>
        off.isFullDay && off.startDate <= dateIso && off.endDate >= dateIso
    );

    options.push({
      dateIso,
      weekdayShort: format(current, 'EEEEEE', { locale: ru }),
      dayNumber: format(current, 'd'),
      monthShort: format(current, 'LLL', { locale: ru }).replace('.', ''),
      isToday: offset === 0,
      isDisabled: !dayCfg?.isWorking || hasFullDayOff,
    });
  }

  return options;
}

/**
 * Чистый расчёт свободных минут старта слотов на указанную дату.
 */
export function computeAvailableSlots(params: {
  bookingDate: string;
  schedule: UserSchedule[];
  slotStepMinutes: number;
  bufferMinutes: number;
  totalDurationMinutes: number;
  activeBookings: BookedInterval[];
  timeOffs: TimeOffInterval[];
  dateWindow: BookingDateWindow;
}): number[] {
  const {
    bookingDate,
    schedule,
    slotStepMinutes,
    bufferMinutes,
    totalDurationMinutes,
    activeBookings,
    timeOffs,
    dateWindow,
  } = params;

  if (totalDurationMinutes <= 0 || slotStepMinutes <= 0) return [];
  if (!isDateWithinHorizon(bookingDate, dateWindow)) return [];

  const dow = getISODay(parseISO(bookingDate));
  const dayCfg = schedule.find((d) => d.dayOfWeek === dow);
  if (!dayCfg || !dayCfg.isWorking) return [];

  if (timeOffs.some((off) => off.isFullDay)) return [];

  const isToday = bookingDate === dateWindow.todayIso;
  const breakStart = dayCfg.breakStartMinutes;
  const breakEnd = dayCfg.breakEndMinutes;
  const slots: number[] = [];

  for (
    let start = dayCfg.startMinutes;
    start + totalDurationMinutes <= dayCfg.endMinutes &&
    start + totalDurationMinutes <= 1440;
    start += slotStepMinutes
  ) {
    const end = start + totalDurationMinutes;

    if (isToday && start <= dateWindow.nowMinutes) continue;

    if (
      breakStart !== null &&
      breakEnd !== null &&
      start < breakEnd &&
      end > breakStart
    ) {
      continue;
    }

    const hitsTimeOff = timeOffs.some((off) => {
      if (off.startMinutes === null || off.endMinutes === null) return false;
      return start < off.endMinutes && end > off.startMinutes;
    });
    if (hitsTimeOff) continue;

    const hitsBooking = activeBookings.some(
      (b) =>
        start < b.endMinutes + bufferMinutes &&
        end + bufferMinutes > b.startMinutes
    );
    if (hitsBooking) continue;

    slots.push(start);
  }

  return slots;
}

export function formatBookingSummary(
  dateIso: string | null,
  startMinutes: number | null,
  locationTitle?: string,
  durationMinutes?: number
): string | null {
  if (!dateIso || startMinutes === null) return null;
  const fmt = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const timePart =
    durationMinutes && durationMinutes > 0
      ? `${fmt(startMinutes)}–${fmt(Math.min(1440, startMinutes + durationMinutes))}`
      : fmt(startMinutes);
  const datePart = format(parseISO(dateIso), 'd MMMM', { locale: ru });
  return locationTitle ? `${datePart}, ${timePart} · ${locationTitle}` : `${datePart}, ${timePart}`;
}

export function calcSelectedServicesTotals(
  services: ReadonlyArray<{ id: string; title: string; price: number; durationMinutes: number }>,
  selectedIds: readonly string[]
): { count: number; totalPrice: number; totalDurationMinutes: number; titles: string } {
  const set = new Set(selectedIds);
  let count = 0;
  let totalPrice = 0;
  let totalDurationMinutes = 0;
  const names: string[] = [];
  for (const s of services) {
    if (!set.has(s.id)) continue;
    count += 1;
    totalPrice += s.price;
    totalDurationMinutes += s.durationMinutes;
    names.push(s.title);
  }
  return { count, totalPrice, totalDurationMinutes, titles: names.join(', ') };
}
