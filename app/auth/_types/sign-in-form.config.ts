import { FormSchema, signInSchema } from '@/shared/types'
import { getFormFields } from '@/shared/lib/utils'

export const scheme: FormSchema = {
  id: 'sign-in',
  title: 'Вход в аккаунт',
  fields: getFormFields(signInSchema),
  submitLabel: 'Войти',
}
