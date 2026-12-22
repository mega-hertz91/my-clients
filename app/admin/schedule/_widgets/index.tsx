import type { Session } from "next-auth";
import { cacheTag } from "next/cache";
import type { $ZodFlattenedError, $ZodError } from "zod/v4/core";
import { ZodError, flattenError } from "zod";

import type { BookingList } from "@/shared/types";
import { bookingListSchema } from "@/shared/types";
import { sql } from "@/shared/db";
import { requireUser } from "@/shared/lib/session";

import { Alert, AlertTitle, AlertDescription } from "@/shared/ui/alert";

import { ScheduleList } from "../_components/";

export const ScheduleListWidget = async () => {
  const user = await requireUser();

  return <CachedScheduleListWidget user={user} />;
};

export const CachedScheduleListWidget = async ({ user }: { user: Session["user"] }) => {
  "use cache";
  cacheTag("schedule-list");

  let dataRows: BookingList = [];

  try {
    dataRows = await sql`
        SELECT *
        FROM bookings
        WHERE user_id_snapshot=${user.id} AND status = 'confirmed'
        ORDER BY created_at
        DESC LIMIT 30`;

  } catch {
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

  const { success, data, error } = bookingListSchema.safeParse(dataRows);

  if (!success) {
    const errors = flattenError(error)
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка валидации данных</AlertTitle>
        <AlertDescription>
          {errors.fieldErrors && Object.entries(errors.fieldErrors).map(([field, messages]) => (
            <div key={field}>
              <strong>{field}:</strong> {messages?.join(", ")}
            </div>
          ))}
        </AlertDescription>
      </Alert>
    );
  }

  return <ScheduleList items={data} />;
};
