'use server';

import { cacheTag } from 'next/cache';
import {
  getBookingsByUserIdAndStatus,
  getBookingStatusCountsByUserId,
} from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import {
  bookingStatusSchema,
  type ActionResult,
  type Booking,
  type BookingStatus,
  type BookingStatusCount,
} from '@/shared/types';

async function getCachedRequestStatusCounts(
  userId: string
): Promise<ActionResult<BookingStatusCount>> {
  'use cache';

  cacheTag('requests-list');
  return getBookingStatusCountsByUserId(userId);
}

async function getCachedRequestsByStatus(
  userId: string,
  status: BookingStatus
): Promise<ActionResult<Booking[]>> {
  'use cache';

  cacheTag('requests-list');
  return getBookingsByUserIdAndStatus(userId, status, 30);
}

export async function getRequestStatusCountsAction(): Promise<
  ActionResult<BookingStatusCount>
> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  return getCachedRequestStatusCounts(user.id);
}

export async function getRequestsByStatusAction(
  rawStatus: unknown
): Promise<ActionResult<Booking[]>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsedStatus = bookingStatusSchema.safeParse(rawStatus);
  const status: BookingStatus = parsedStatus.success
    ? parsedStatus.data
    : 'pending';

  return getCachedRequestsByStatus(user.id, status);
}
