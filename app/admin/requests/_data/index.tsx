import { type ResponseClient, fetchData } from "@/shared/lib"
import { Booking } from "@/shared/types";

import { RequestsListWidget } from "../_widgets/requests-list.widget";

export const BookingdData = async () => {
  'use cache';

  let response: ResponseClient<Booking[]> | null = null;

  try {
    response = await fetchData<Booking[]>('/api/schedule');
  } catch (error) {
    console.error("Error fetching schedule data:", error);
    return <div className="text-red-500 bg-red-100 p-6 rounded">Ошибка загрузки данных расписания</div>;
  }

  const { data } = response;

  return <RequestsListWidget initialRequests={data} />;
}
