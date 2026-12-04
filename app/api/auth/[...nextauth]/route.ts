import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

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
          credentials?.login === "admin" &&
          credentials?.password === "12345678"
        ) {
          // Возвращаемый объект запишется в JWT
          return { id: "1", name: "Admin", email: "admin@example.com" };
        }

        // Если данные не подошли, возвращаем null (пользователь увидит ошибку)
        return null;
      },
    }),
  ],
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
