import type { Booking } from "@/shared/types/entity/booking.type";
import { bookingStatusSchema, bookingSttausCountSchema } from "@/shared/types/entity/booking.type";
import { sql } from "@/shared/db";
import { cacheTag } from "next/cache";
import { Alert, AlertTitle, AlertDescription } from "@/shared/ui/alert";

import { BookingStatusFilter } from "../_components/";

export const BookingStatusFilterWidget = async ({ searchParams } : { searchParams: Promise<Record<string, string | null>> }) => {
  'use cache';

  cacheTag('requests-list');

  let rawData: Record<string, unknown>[] = [];
  let status: Booking['status'] = 'pending';

  const query = (await searchParams);
  const statusValidation = bookingStatusSchema.safeParse(query?.status);
  if (statusValidation.success) status = statusValidation.data;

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
        <AlertDescription>Произошла ошибка при получении данных о заявках. Пожалуйста, попробуйте позже.</AlertDescription>
      </Alert>
    );
  }

  const { success, data } = bookingSttausCountSchema.safeParse(rawData);
  if (!success) return null;

  return <BookingStatusFilter items={data} currentStatus={status} />;
}
