import { type FormSchema, signInSchema } from '@/shared/types'

export const scheme: FormSchema<typeof signInSchema> = {
  id: 'sign-in',
  title: 'Вход в аккаунт',
  validationSchema: signInSchema,
  submitLabel: 'Войти',
}
