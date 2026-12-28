'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { updateBookingStatus } from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import {
  UUIDSchema,
  type ActionResult,
  type Booking,
} from '@/shared/types';

async function changeBookingStatus(
  id: unknown,
  nextStatus: 'confirmed' | 'cancelled'
): Promise<ActionResult<Booking>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsedId = UUIDSchema.safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'Некорректный идентификатор записи' };
  }

  const result = await updateBookingStatus(parsedId.data, user.id, nextStatus);
  if (!result.success) return result;
  if (!result.data) return { success: false, error: 'Запись не найдена' };

  updateTag('requests-list');
  updateTag('public-booking-slots');
  revalidatePath('/admin/schedule');

  return { success: true, data: result.data };
}

export async function confirmBooking(
  id: unknown
): Promise<ActionResult<Booking>> {
  return changeBookingStatus(id, 'confirmed');
}

export async function rejectBooking(
  id: unknown
): Promise<ActionResult<Booking>> {
  return changeBookingStatus(id, 'cancelled');
}
