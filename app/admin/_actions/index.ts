'use server';

import type { Booking } from "@/shared/types";
import { sql } from "@/shared/db";
import { updateTag } from "next/cache";

export const confirmBooking = async (id: string) => {
  try {
    const rows = await sql<Booking[]>`UPDATE bookings SET status = 'confirmed' WHERE id = ${id} RETURNING *`;
    if (!rows.length) return null;
    updateTag('requests-list');
    return rows[0];
  } catch (error) {
    console.error("Error fetching booking data:", error);
    return null;
  }
};

export const rejectBooking = async (id: string) => {
  try {
    const rows = await sql<Booking[]>`UPDATE bookings SET status = 'cancelled' WHERE id = ${id} RETURNING *`;
    if (!rows.length) return null;
    updateTag('requests-list');
    return rows[0];
  } catch (error) {
    console.error("Error fetching booking data:", error);
    return null;
  }
};
