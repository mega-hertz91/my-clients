import { FormSchema, resetPasswordSchema } from '@/shared/types'
import { getFormFields } from '@/shared/lib/utils'

export const scheme: FormSchema = {
  id: 'recovery-form',
  title: 'Восстановление пароля',
  fields: getFormFields(resetPasswordSchema),
  submitLabel: 'Восстановить пароль',
}
