import type { Session } from "next-auth";
import { cacheTag } from "next/cache";

import type { Booking } from "@/shared/types";
import { sql } from "@/shared/db";
import { requireUser } from "@/shared/lib/session";

import { Alert, AlertTitle, AlertDescription } from "@/shared/ui/alert";

import { ScheduleList } from '../_components/'

export const ScheduleListWidget = async () => {
  const user = await requireUser();

  return <CachedScheduleListWidget user={user} />
}

export const CachedScheduleListWidget = async ({ user }: { user: Session["user"] }) => {
  'use cache';
  cacheTag('schedule-list');

  let rows: Booking[] = [];

  try {
    rows = await sql<Booking[]>`SELECT * FROM bookings WHERE user_id_snapshot=${user.id} AND status = 'confirmed' ORDER BY created_at DESC LIMIT 30`;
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

  return <ScheduleList items={rows} />
}
