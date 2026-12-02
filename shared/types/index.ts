import type { Booking } from './entity'

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

export type DemoBooking = Booking & { cancellationReason: string | null }

export * from './common.type'
export * from './entity'
export * from './form.type'
