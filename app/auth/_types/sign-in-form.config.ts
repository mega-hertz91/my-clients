import { FormSchema } from '@/shared/types';

export const scheme: FormSchema = {
  id: 'sign-in',
  title: 'Вход в аккаунт',
  fields: [
    {
      label: 'Имя пользователя или email',
      type: 'text',
      name: 'login',
      placeholder: 'example',
    },
    {
      label: 'Пароль',
      type: 'password',
      name: 'password',
      placeholder: '******',
    },
  ],
  submitLabel: 'Войти',
}
