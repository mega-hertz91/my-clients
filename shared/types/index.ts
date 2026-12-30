import { UUID } from "./common.type";
import type { Booking } from "./entity";

export type UnknownRecord = Record<string, unknown>;

/**
 * Тип для получения данных в виджетах
 */
export type ServerActionData<TState extends UnknownRecord, TData extends UnknownRecord | UnknownRecord[] = Partial<TState>> =
  | {
      success: true;
      data: TData;
    }
  | { success: false; message?: string, error?: string };

  /**
   * Тип для экшенов с фолрмами
   */
  export type ActionFormState<TState extends UnknownRecord> = {
    success: 'idle',
  } | {
    timestamp: number;
    success: true;
    message?: string;
    data: Partial<TState>;
  } | {
    timestamp: number;
    success: false;
    message?: string;
    fieldErrors?: {[ K in keyof TState]?: string[]};
    values?: {[ K in keyof TState ]?: TState[K]};
  }

export type DemoBooking = Booking & { cancellationReason: string | null };

export type ServerActionQueryByID<TEntity extends UnknownRecord> = (id: UUID) => Promise<ServerActionData<TEntity, TEntity>>;
export type ServerActionQuery<TEntity extends UnknownRecord[]> = (params?: UnknownRecord) => Promise<ServerActionData<TEntity[number], TEntity>>;
export type ServerActionForm<TEntity extends UnknownRecord> = (prevState: ActionFormState<TEntity>, formData: FormData) => Promise<ActionFormState<TEntity>>;

export * from "./common.type";
export * from "./entity";
export * from "./form.type";
