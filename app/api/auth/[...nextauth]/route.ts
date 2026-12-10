import type { UserAuthData } from "@/shared/types";
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare, hash } from "bcrypt";
import { sql } from "@/shared/db";

const SALT_ROUNDS = 10;

/**
 * Соновной эндпоинт для входа по username or email
 */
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
        // Проверяем, что логин и пароль были переданы
        if (!credentials?.login || !credentials?.password) return null;

        try {
          // Ищем пользователя в базе данных по логину
          const rows = await sql<
            UserAuthData[]
          >`SELECT id, password_hash, role, avatar_url, username, email FROM users WHERE username = ${credentials?.login} OR email = ${credentials?.login}`;

          // Если пользователь не найден, возвращаем null
          if (!rows.length) return null;
          const user = rows[0];

          const { passwordHash, ...userFields } = user;

          const credentialHash = await hash(credentials.password, SALT_ROUNDS);

          // Сравниваем хэш пароля из базы данных с хэшем введенного пароля
          if (!compare(credentialHash, passwordHash)) return null;

          return userFields;
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // При успешной авторизации добавляем данные пользователя в токен
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.role = user.role;
        token.username = user.username;
        token.avatarUrl = user.avatarUrl;
      }
      return token;
    },
    async session({ session, token }) {
      // При каждом чтении сессии явно наполняем session.user из token
      session.user = {
        ...session.user,
        id: token.id,
        email: token.email,
        role: token.role,
        username: token.username,
        avatarUrl: token.avatarUrl,
      };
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
