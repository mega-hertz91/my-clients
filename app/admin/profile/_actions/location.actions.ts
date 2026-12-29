'use server';

import { prettifyError, flattenError, ZodError } from 'zod';
import { revalidatePath, updateTag } from 'next/cache';
import { getCurrentUser } from '@/shared/lib/session';

import type { ServerAction, ServerActionCreate, ServerActionDelete, ServerActionUpdate } from '@/shared/types';
import {
  locationSchema,
  deleteLocationSchema,
  type Location,
  type CreateLocationInput,
  type UpdateLocationInput,
  type DeleteLocationInput,
} from '@/shared/types/entity';
import {
  createLocation,
  deleteLocation,
  getLocationsByUserId,
  updateLocation,
} from '@/shared/db';

export const getLocationsAction: ServerAction<Location[]> = async () => {
  const timestamp = Date.now();

  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new Error('Необходимо авторизоваться');

    const data = getLocationsByUserId(user.id);

    return {
      timestamp,
      success: true,
      data,
    }
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        timestamp,
        success: false,
        message: prettifyError(error) ?? 'Проверьте заполнение полей',
        fieldErrors: flattenError(error).fieldErrors,
      };
    }
    return {
      timestamp,
      success: false,
      message: error instanceof Error ? error.message : 'Произошла ошибка',
    };
  }
}

export const createLocationAction: ServerActionCreate<CreateLocationInput> = async (
  prevState,
  formData,
) => {
  const timestamp = Date.now();

  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new Error('Необходимо авторизоваться');
    formData.set('userId', user.id);

    const parsedLocation = locationSchema.parse(Object.fromEntries(formData.entries()));
    const data = await createLocation(parsedLocation);

    revalidatePath('/admin/profile');
    revalidatePath('/admin/profile/locations');

    updateTag('public-booking-master');
    updateTag('public-booking-slots');

    return {
      timestamp,
      success: true,
      message: 'Локация успешно создана',
      data,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        timestamp,
        success: false,
        message: prettifyError(error) ?? 'Проверьте заполнение полей',
        fieldErrors: flattenError(error).fieldErrors,
        values: Object.fromEntries(formData.entries()),
      };
    }

    return {
      timestamp,
      success: false,
      message: error instanceof Error ? error.message : 'Произошла ошибка',
    };
  }
}

export const updateLocationAction: ServerActionUpdate<UpdateLocationInput> = async (
  prevState,
  formData,
  id,
) => {
  const timestamp = Date.now();

  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new Error('Необходимо авторизоваться');
    formData.set('userId', user.id);
    formData.set('id', id);

    const parsed = locationSchema.parse(Object.fromEntries(formData.entries()));
    const data = await updateLocation(parsed);

    revalidatePath('/admin/profile');
    revalidatePath('/admin/profile/locations');

    updateTag('public-booking-master');
    updateTag('public-booking-slots');
    return {
      timestamp,
      success: true,
      data,
      message: 'Локация успешно обновлена',
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        timestamp,
        success: false,
        message: prettifyError(error) ?? 'Проверьте заполнение полей',
        fieldErrors: flattenError(error).fieldErrors,
        values: Object.fromEntries(formData.entries()),
      };
    }

    return {
      timestamp,
      success: false,
      message: error instanceof Error ? error.message : 'Произошла ошибка',
    }
  }
}

export const deleteLocationAction: ServerActionDelete<DeleteLocationInput> = async (
 prevState,
 id
) => {
  const timestamp = Date.now();

  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new Error('Необходимо авторизоваться');

    const parsed = deleteLocationSchema.parse({ id, userId: user.id });

    const result = await deleteLocation(parsed);

    revalidatePath('/admin/profile');
    revalidatePath('/admin/profile/locations');

    updateTag('public-booking-master');
    updateTag('public-booking-slots');

    return {
      timestamp,
      success: true,
      message: 'Локация успешно удалена',
      data: result,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        timestamp,
        success: false,
        message: prettifyError(error) ?? 'Проверьте заполнение полей',
        fieldErrors: flattenError(error).fieldErrors,
      };
    }

    return {
      timestamp,
      success: false,
      message: error instanceof Error ? error.message : 'Произошла ошибка',
    }
  }
}
