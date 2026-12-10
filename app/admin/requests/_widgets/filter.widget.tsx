import type { Booking } from "@/shared/types";
import { sql } from "@/shared/db";
import { cacheTag } from "next/cache";
import { Alert, AlertTitle, AlertDescription } from "@/shared/ui/alert";

import { BookingStatusFilter } from "../_components/";

export const BookingStatusFilterWidget = async ({ searchParams } : { searchParams: Promise<Record<string, string | null>> }) => {
  'use cache';

  cacheTag('requests-list');

  let rows: { status: Booking['status']; count: number }[] = [];
  let status: Booking['status'] = 'pending';

  const query = (await searchParams);
  if ('status' in query && query?.status) status = query.status as Booking['status'];

  try {
    rows = await sql<{ status: Booking['status']; count: number }[]>`
      SELECT status, COUNT(*) as count
      FROM bookings
      WHERE status IN ('pending', 'cancelled')
      GROUP BY status
      ORDER BY status DESC
    `;
  } catch {
    return <Alert variant="destructive">
      <AlertTitle>Ошибка при получении данных</AlertTitle>
      <AlertDescription>Произошла ошибка при получении данных о заявках. Пожалуйста, попробуйте позже.</AlertDescription>
    </Alert>;
  }

  return <BookingStatusFilter items={rows} currentStatus={status} />;
}
