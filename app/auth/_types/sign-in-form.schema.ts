import { z } from 'zod'

export const validationSchema = z.object({
  login: z.union([
    z.email('Введите корректный email'),
    z.string().min(3, 'Имя пользователя должно быть не менее 3 символов'),
  ]),
  password: z.string().min(5, 'Пароль должен быть не менее 5 символов'), // TODO: add password complexity validation
})

export type SignInFormData = z.infer<typeof validationSchema>
