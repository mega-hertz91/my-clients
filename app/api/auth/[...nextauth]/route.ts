import type { UserJWT, UserRecord } from '@/shared/types'
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";


const mockUser: UserRecord = {
  id: "2d9ee40c-22f6-4545-bcc3-6fc89616f4b0",
  role: "admin",
  username: "admin",
  email: "admin@admin.com",
  fullName: "Admin",
  phone: null,
  avatarUrl: null,
  bio: null,
  slug: "admin",
  schedule: [],
  slotStepMinutes: 30,
  bufferMinutes: 0,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  passwordHash: '12345678', // Хэш пароля для тестирования (в реальном приложении храните хэши, а не открытые пароли)
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      // Поля, которые NextAuth автоматически отобразит на своей стандартной форме входа
      credentials: {
        login: {
          label: "Имя пользователя",
          type: "text",
          placeholder: "admin",
        },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        // Временная жесткая проверка для тестирования без базы данных
        if (
          credentials?.login === mockUser.username &&
          credentials?.password === mockUser.passwordHash // В реальном приложении сравнивайте с хэшем пароля
        ) {
          // Возвращаемый объект запишется в JWT
          const { id, username, email } = mockUser;
          return { id, name: username, email } as UserJWT;
        }

        // Если данные не подошли, возвращаем null (пользователь увидит ошибку)
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // При успешной авторизации добавляем данные пользователя в токен
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      // Добавляем данные из токена в сессию
      if (token) {
        session.user = {
          name: token.name as string,
          email: token.email as string,
        };
      }
      return session;
    },
  },
  session: {
    strategy: "jwt", // Для Credentials обязательно использовать JWT стратегию
  },
  pages: {
    signIn: "/auth/sign-in", // Путь к вашей будущей странице входа
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
