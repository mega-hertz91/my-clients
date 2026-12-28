'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { flattenError } from 'zod';
import { getUserById, updateUserProfile } from '@/shared/db';
import { getCurrentUser } from '@/shared/lib/session';
import type { ActionResult, ServerAction } from '@/shared/types';
import {
  updateProfileSchema,
  type Profile,
  type UpdateProfileInput,
} from '../_types';

export async function getProfileAction(): Promise<ActionResult<Profile>> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { success: false, error: 'Необходимо авторизоваться' };
  }

  const result = await getUserById(user.id);
  if (!result.success) return result;
  if (!result.data) return { success: false, error: 'Профиль не найден' };

  return { success: true, data: result.data };
}

export const updateProfileAction: ServerAction<UpdateProfileInput> = async (
  _prevState,
  formData
) => {
  const timestamp = Date.now();
  const user = await getCurrentUser();

  if (!user?.id) {
    return { timestamp, success: false, message: 'Необходимо авторизоваться' };
  }

  const rawValues = Object.fromEntries(formData.entries());
  const parsed = updateProfileSchema.safeParse(rawValues);

  const getString = (key: string) => {
    const val = rawValues[key];
    return typeof val === 'string' ? val : undefined;
  };

  if (!parsed.success) {
    const slotStep = getString('slotStepMinutes');
    const buffer = getString('bufferMinutes');

    return {
      timestamp,
      success: false,
      message: parsed.error.issues[0]?.message ?? 'Проверьте заполнение полей',
      fieldErrors: flattenError(parsed.error).fieldErrors,
      values: {
        fullName: getString('fullName'),
        username: getString('username'),
        email: getString('email'),
        phone: getString('phone'),
        slug: getString('slug'),
        avatarUrl: getString('avatarUrl'),
        bio: getString('bio'),
        slotStepMinutes: slotStep ? Number(slotStep) : undefined,
        bufferMinutes:
          buffer !== undefined && buffer !== '' ? Number(buffer) : undefined,
      },
    };
  }

  const data = parsed.data;
  const result = await updateUserProfile(user.id, data);

  if (!result.success) {
    return {
      timestamp,
      success: false,
      message: result.error,
      fieldErrors: result.fieldErrors,
      values: data,
    };
  }

  revalidatePath('/admin/profile');
  updateTag('public-booking-master');
  updateTag('public-booking-slots');

  return {
    timestamp,
    success: true,
    message: 'Профиль обновлён',
    data: {
      fullName: result.data.fullName,
      username: result.data.username ?? data.username,
      email: result.data.email,
      phone: result.data.phone,
      slug: result.data.slug,
      avatarUrl: result.data.avatarUrl,
      bio: result.data.bio,
      slotStepMinutes: result.data.slotStepMinutes,
      bufferMinutes: result.data.bufferMinutes,
    },
  };
};
