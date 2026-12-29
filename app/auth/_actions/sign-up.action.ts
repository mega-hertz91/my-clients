'use server'

import type { ServerActionCreate, SignUpInput } from '@/shared/types'
import { flattenError } from 'zod'
import { sleep } from '@/shared/lib/utils'

import { signUpSchema as validationSchema } from '@/shared/types/entity'

export const signUp: ServerActionCreate<SignUpInput> = async (
  _prevState,
  formData,
) => {
  await sleep(350)

  const timestamp = Date.now()
  const { error, data, success } = await validationSchema.safeParseAsync(Object.fromEntries(formData.entries()))

  if (!success) return {
    timestamp,
    success: false,
    fieldErrors: flattenError(error).fieldErrors,
    values: {
      email: formData.get('email') as string,
      username: formData.get('username') as string,
    },
  }

  return {
    timestamp,
    success: true,
    message: 'Регистрация прошла успешно',
    data,
  }
}
