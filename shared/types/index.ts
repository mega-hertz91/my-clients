import type { Booking } from "./entity";

/**
 * Тип для получения данных в виджетах
 */
export type ServerActionResult<T extends Record<string, unknown>> =
  | {
      success: true;
      data: {
        [Key in keyof T]: T[Key];
      };
    }
  | { success: false; message?: string };

export type DemoBooking = Booking & { cancellationReason: string | null };

export * from "./common.type";
export * from "./entity";
export * from "./form.type";
