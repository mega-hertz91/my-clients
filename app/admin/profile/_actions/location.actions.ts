'use server';

import { prettifyError, flattenError, ZodError } from 'zod';
import { revalidatePath, updateTag } from 'next/cache';
import { requireUser } from '@/shared/lib/session';

import type { ServerActionQuery, ServerActionForm } from '@/shared/types';
import {
  locationSchema,
  locationListSchema,
  deleteLocationSchema,
  type LocationList,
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

export const getLocationsAction: ServerActionQuery<LocationList> = async () => {
  const user = await requireUser();

  try {
    const rows = await getLocationsByUserId(user.id);
    const data = locationListSchema.parse(rows);

    return {
      success: true,
      data,
    }
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message: prettifyError(error) ?? 'Проверьте заполнение полей',
      };
    }
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Произошла ошибка',
    };
  }
}

export const createLocationAction: ServerActionForm<CreateLocationInput> = async (
  prevState,
  formData,
) => {
  const timestamp = Date.now();

  try {
    const user = await requireUser();
    formData.set('userId', user.id);

    const parsedLocation = locationSchema.parse(Object.fromEntries(formData.entries()));
    const rows = await createLocation(parsedLocation);
    const data = locationSchema.parse(rows[0]);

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
