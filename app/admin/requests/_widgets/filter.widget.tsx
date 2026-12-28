import { Suspense } from 'react';
import { cacheTag } from 'next/cache';
import { bookingSttausCountSchema } from '@/shared/types/entity/booking.type';
import { sql } from '@/shared/db';
import { Skeleton } from '@/shared/ui';
import { Alert, AlertTitle, AlertDescription } from '@/shared/ui/alert';

import { BookingStatusFilter } from '../_components/';

export const BookingStatusFilterWidget = async () => {
  'use cache';

  cacheTag('requests-list');

  let rawData: Record<string, unknown>[] = [];

  try {
    rawData = await sql`
      SELECT status, COUNT(*) as count
      FROM bookings
      WHERE status IN ('pending', 'cancelled')
      GROUP BY status
      ORDER BY status DESC
    `;
  } catch {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка при получении данных</AlertTitle>
        <AlertDescription>
          Произошла ошибка при получении данных о заявках. Пожалуйста, попробуйте позже.
        </AlertDescription>
      </Alert>
    );
  }

  const { success, data } = bookingSttausCountSchema.safeParse(rawData);
  if (!success) return null;

  return (
    <Suspense fallback={<Skeleton className="mt-3 h-10 w-full rounded-lg" />}>
      <BookingStatusFilter items={data} />
    </Suspense>
  );
};
