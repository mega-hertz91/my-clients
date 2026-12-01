'use server'

import { redirect } from 'next/navigation'

import { FormState } from '@/shared/lib/lib/interfaces'
import { parseFormData, sleep } from '@/shared/lib/lib/utils'

import { validationSchema } from '../_types/sign-up-form.schema'

export async function signUp(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await sleep(350)

  const { success, state } = parseFormData(validationSchema, formData)
  if (!success) return state

  redirect('/auth/sign-in')
}
