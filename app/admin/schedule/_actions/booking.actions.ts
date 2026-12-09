'use server';

import type { ActionResult } from '@/shared/types';
import type { Booking } from '@/shared/types/entity/booking.type';
import { updateTag } from 'next/cache';
import { addMockBooking, updateMockBooking, mockMasterId, mockLocationId } from '@/shared/db/mock-data';
import {
  createBookingActionSchema,
  updateBookingActionSchema,
  cancelBookingActionSchema,
} from '../_types/schedule.types';

/**
 * Заглушка Server Action: создание бронирования
 */
export async function createBookingAction(input: unknown): Promise<ActionResult<Booking>> {
  const parsed = createBookingActionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Ошибка валидации данных бронирования',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const newBooking: Booking = {
    id: crypto.randomUUID(),
    bookingCode: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'confirmed',
    bookingDate: data.bookingDate,
    startMinutes: data.startMinutes,
    endMinutes: data.startMinutes + data.durationMinutes,
    totalDurationMinutes: data.durationMinutes,
    totalPrice: data.price,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: crypto.randomUUID(),
        title: data.serviceTitle,
        price: data.price,
        durationMinutes: data.durationMinutes,
      },
    ],
    clientName: data.clientName,
    clientPhone: data.clientPhone,
    clientEmail: data.clientEmail ?? null,
    clientComment: data.clientComment ?? null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  addMockBooking(newBooking);

  updateTag('booking-confirmed-data'); // Инвалидация кэша после создания новой записи

  return {
    success: true,
    data: newBooking,
  };
}

/**
 * Заглушка Server Action: обновление бронирования
 */
export async function updateBookingAction(input: unknown): Promise<ActionResult<Booking>> {
  const parsed = updateBookingActionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Ошибка валидации при обновлении записи',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, ...changes } = parsed.data;
  const updated = updateMockBooking(id, changes);

  if (!updated) {
    return {
      success: false,
      error: 'Запись не найдена',
    };
  }

  return {
    success: true,
    data: updated,
  };
}

/**
 * Заглушка Server Action: отмена бронирования
 */
export async function cancelBookingAction(input: unknown): Promise<ActionResult<{ id: string; status: 'cancelled' }>> {
  const parsed = cancelBookingActionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Некорректный ID записи для отмены',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id } = parsed.data;
  const updated = updateMockBooking(id, { status: 'cancelled' });

  if (!updated) {
    return {
      success: false,
      error: 'Запись не найдена',
    };
  }

  return {
    success: true,
    data: { id, status: 'cancelled' },
  };
}
