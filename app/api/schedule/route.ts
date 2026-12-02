import { NextRequest, NextResponse } from 'next/server';
import { getConfirmedBookings, getMockBookings } from '@/shared/db/mock-data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');

  let bookings = status
    ? getMockBookings().filter((b) => b.status === status)
    : getConfirmedBookings();

  // Сортировка по дате и времени
  bookings = bookings.sort((a, b) => {
    const dateComparison = a.bookingDate.localeCompare(b.bookingDate);
    if (dateComparison !== 0) return dateComparison;
    return a.startMinutes - b.startMinutes;
  });

  return NextResponse.json({
    success: true,
    data: bookings,
  });
}
