import type { NextApiRequest, NextApiResponse } from 'next'
import { ActionResult } from '@/shared/types';
import { SignInFormData } from '@/app/auth/_types/sign-in-form.schema';

export async function POST(req: NextApiRequest, res: NextApiResponse<ActionResult>) {
  const { login, password } = req.body as SignInFormData;

  if (login === 'test@test.com' && password === 'password123') {
    return res.status(200).json({
      success: true,
      message: 'Вход выполнен успешно',
    });
  } else {
    return res.status(401).json({
      success: false,
      message: 'Неверный логин или пароль',
    });
  }
}
