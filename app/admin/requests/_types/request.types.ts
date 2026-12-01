import { z } from 'zod';
export const approveRequestInputSchema = z.object({
  id: z.string().uuid('Некорректный идентификатор заявки'),
});

export type ApproveRequestInput = z.infer<typeof approveRequestInputSchema>;

export const rejectRequestInputSchema = z.object({
  id: z.string().uuid('Некорректный идентификатор заявки'),
  reason: z.string().max(500, 'Причина не должна превышать 500 символов').optional(),
});

export type RejectRequestInput = z.infer<typeof rejectRequestInputSchema>;

export const requestFilterSchema = z.enum(['all', 'pending', 'confirmed', 'cancelled']);

export type RequestFilter = z.infer<typeof requestFilterSchema>;

export interface RequestStats {
  all: number;
  pending: number;
  confirmed: number;
  cancelled: number;
}
