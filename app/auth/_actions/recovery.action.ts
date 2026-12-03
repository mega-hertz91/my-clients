'use server'

import { redirect } from 'next/navigation'

import { ActionFormState } from '@/shared/types'
import { parseFormData, sleep } from '@/shared/lib/utils'

import { validationSchema } from '../_types/recovery-form.schema'

export async function recovery(
  _prevState: ActionFormState,
  formData: FormData,
): Promise<ActionFormState> {
  await sleep(350)

  const validationState = parseFormData(validationSchema, formData);

  const validationResponse = validationState
  if (!validationResponse.success) return validationResponse;

  redirect('/auth/sign-in')
}
