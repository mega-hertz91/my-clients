'use server';

import type { ActionResult } from '@/shared/types';
import type { Booking } from '@/shared/types/entity/booking.type';
import { updateMockBooking } from '@/shared/db/mock-data';
import {
  approveRequestInputSchema,
  rejectRequestInputSchema,
} from '../_types/request.types';

export async function approveRequestAction(input: unknown): Promise<ActionResult<Booking>> {
  const parsed = approveRequestInputSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() || 'general';
      fieldErrors[field] = fieldErrors[field] || [];
      fieldErrors[field].push(issue.message);
    }

    return {
      success: false,
      error: 'Ошибка валидации параметров подтверждения',
      fieldErrors,
    };
  }

  const updated = updateMockBooking(parsed.data.id, {
    status: 'confirmed',
  });

  if (!updated) {
    return {
      success: false,
      error: 'Заявка не найдена',
    };
  }

  return {
    success: true,
    data: updated,
  };
}

export async function rejectRequestAction(input: unknown): Promise<ActionResult<Booking>> {
  const parsed = rejectRequestInputSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() || 'general';
      fieldErrors[field] = fieldErrors[field] || [];
      fieldErrors[field].push(issue.message);
    }

    return {
      success: false,
      error: 'Ошибка валидации параметров отклонения',
      fieldErrors,
    };
  }

  const updated = updateMockBooking(parsed.data.id, {
    status: 'cancelled',
  });

  if (!updated) {
    return {
      success: false,
      error: 'Заявка не найдена',
    };
  }

  return {
    success: true,
    data: updated,
  };
}
