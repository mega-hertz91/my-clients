'use server';

import { revalidatePath, updateTag } from 'next/cache';
import {
  createLocation,
  deleteLocation,
  getLocationsByUserId,
  updateLocation,
} from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import { getFieldErrors } from '@/shared/lib/utils';
import {
  createLocationSchema,
  deleteLocationSchema,
  updateLocationSchema,
  type ActionResult,
  type Location,
} from '@/shared/types';

export async function getLocationsAction(): Promise<ActionResult<Location[]>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  return getLocationsByUserId(user.id);
}

export async function createLocationAction(
  input: unknown
): Promise<ActionResult<Location>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = createLocationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте данные локации',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const result = await createLocation(user.id, parsed.data);
  if (!result.success) return result;

  revalidatePath('/admin/profile');
  revalidatePath('/admin/profile/locations');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');
  return result;
}

export async function updateLocationAction(
  input: unknown
): Promise<ActionResult<Location>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = updateLocationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Проверьте данные локации',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const result = await updateLocation(user.id, parsed.data);
  if (!result.success) return result;

  revalidatePath('/admin/profile');
  revalidatePath('/admin/profile/locations');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');
  return result;
}

export async function deleteLocationAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const parsed = deleteLocationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Некорректный идентификатор локации',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const result = await deleteLocation(parsed.data.id, user.id);
  if (!result.success) return result;

  revalidatePath('/admin/profile');
  revalidatePath('/admin/profile/locations');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');
  return result;
}
