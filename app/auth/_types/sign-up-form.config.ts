import { type FormSchema, signUpSchema } from '@/shared/types'

export const scheme: FormSchema<typeof signUpSchema> = {
  id: 'sign-up',
  title: 'Создать аккаунт',
  validationSchema: signUpSchema,
  submitLabel: 'Отправить заявку',
}
