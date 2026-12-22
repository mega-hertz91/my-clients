import { userAuthSchema, signInSchema } from "@/shared/types/entity/user.type";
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
        username: {
          label: "Имя пользователя",
          type: "text",
          placeholder: "admin",
        },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        try {
          // Проверяем, что логин и пароль были переданы
          const credentialsData = signInSchema.parse(credentials);
          // Ищем пользователя в базе данных по логину
          const rows =
              await sql`
                SELECT id, password_hash, role, avatar_url, username, email
                FROM users
                WHERE username = ${credentialsData.username} OR email = ${credentialsData.username}`;

          // Если пользователь не найден, возвращаем null
          if (!rows.length) throw new Error("Пользователь не найден");
          const user = userAuthSchema.parse(rows[0]);

          const { passwordHash, ...userFields } = user;

          const credentialHash = await hash(
            credentialsData.password,
            SALT_ROUNDS,
          );

          // Сравниваем хэш пароля из базы данных с хэшем введенного пароля
          if (!compare(credentialHash, passwordHash))
            throw new Error("Неверный пароль");

          return userFields;
        } catch (error) {
          console.error("Ошибка авторизации:", error);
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
