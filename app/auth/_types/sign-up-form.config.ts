import { FormSchema, signUpSchema } from '@/shared/types'
import { getFormFields } from '@/shared/lib/utils'

export const scheme: FormSchema = {
  id: 'sign-up',
  title: 'Создать аккаунт',
  fields: getFormFields(signUpSchema),
  submitLabel: 'Отправить заявку',
}
