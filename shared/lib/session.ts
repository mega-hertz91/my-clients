import 'server-only';
import { cache } from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connection } from 'next/server';

// React.cache() дедуплицирует вызов: если вызвать getCurrentUser()
// одновременно в layout.tsx и в page.tsx, запрос выполнится только 1 раз за рендер!
export const getCurrentUser = cache(async () => {
  await connection(); // ждем, пока установится соединение с БД
  const session = await getServerSession(authOptions);
  return session?.user ?? null;
});

// Хелпер для защищенных страниц — сразу редиректит, если не залогинен
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/sign-in');
  return user;
}
