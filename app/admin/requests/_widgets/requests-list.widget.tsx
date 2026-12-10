import { cacheTag } from "next/cache";
import { Session } from "next-auth";

import type { Booking } from "@/shared/types";
import { sql } from "@/shared/db";
import { requireUser } from "@/shared/lib/session";
import { Alert, AlertTitle, AlertDescription } from "@/shared/ui/alert";

import { RequestsList } from "../_components/";
import { confirmBooking, rejectBooking } from "../../_actions/";

/**
 * ============================================================================================
 * Виджет для отображения списка заявок с возможностью фильтрации по статусу
 * ===========================================================================================
 * @param param0
 * @returns
 */
export const RequestsListWidget = async ({ searchParams }: {
  searchParams: Promise<Record<string, string | null>>;
}) => {
  const user = await requireUser();
  const query = await (searchParams);

  console.log(query)

  return <CachedRequestsListWidget searchParams={query} user={user} />;
}

/**
 * ============================================================================================
 * Кэшированный виджет для отображения списка заявок с возможностью фильтрации по статусу
 * ===========================================================================================
 * @param param0
 * @returns
 */
export const CachedRequestsListWidget = async ({
  searchParams,
  user,
}: {
  searchParams: Record<string, string | null>;
  user: Session["user"];
}) => {
  "use cache";

  cacheTag("requests-list");

  let rows: Booking[] = [];

  let status: Booking["status"] = "pending"; // Default status if not provided in searchParams

  if ("status" in searchParams && searchParams?.status)
    status = searchParams.status as Booking["status"];

  try {
    rows = await sql<
      Booking[]
    >`SELECT * FROM bookings WHERE user_id_snapshot = ${user.id} AND status = ${status} ORDER BY created_at DESC LIMIT 30`;
  } catch (error) {
    console.error("Error fetching schedule data:", error);
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка при получении данных</AlertTitle>
        <AlertDescription>
          Произошла ошибка при получении данных о заявках. Пожалуйста,
          попробуйте позже.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <RequestsList
      items={rows}
      approveRequestAction={confirmBooking}
      rejectRequestAction={rejectBooking}
    />
  );
};
