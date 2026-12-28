import { signInSchema } from "@/shared/types/entity/user.type";
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcrypt";
import { getUserForAuth } from "@/shared/db";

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
          const parsedCredentials = signInSchema.safeParse(credentials);
          if (!parsedCredentials.success) return null;

          const userRes = await getUserForAuth(parsedCredentials.data.username);
          if (!userRes.success || !userRes.data) return null;

          const { passwordHash, ...userFields } = userRes.data;
          const isPasswordValid = await compare(
            parsedCredentials.data.password,
            passwordHash
          );

          if (!isPasswordValid) return null;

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
