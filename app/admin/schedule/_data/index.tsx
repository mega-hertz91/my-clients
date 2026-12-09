import { type ResponseClient, fetchData } from "@/shared/lib"
import { cacheLife, cacheTag } from "next/cache";
import { Booking } from "@/shared/types";

import { ScheduleListWidget } from "../_widgets/schedule-list.widget";

export const BookingConfirmedData = async () => {
  'use cache';

  cacheLife({
    stale: 60 * 60, // 1 hour
  }); // Cache for 1 hour

  cacheTag('booking-confirmed-data'); // Tag for cache invalidation

  let response: ResponseClient<Booking[]> | null = null;

  try {
    response = await fetchData<Booking[]>('/api/schedule?status=confirmed');
  } catch (error) {
    console.error("Error fetching schedule data:", error);
    return <div className="text-red-500 bg-red-100 p-6 rounded">Ошибка загрузки данных расписания</div>;
  }

  const { data } = response;

  return <ScheduleListWidget initialBookings={data} />;
}
