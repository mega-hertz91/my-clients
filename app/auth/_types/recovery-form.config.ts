import { FormSchema, resetPasswordSchema } from '@/shared/types'

export const scheme: FormSchema<typeof resetPasswordSchema> = {
  id: 'recovery-form',
  title: 'Восстановление пароля',
  validationSchema: resetPasswordSchema,
  submitLabel: 'Восстановить пароль',
}
