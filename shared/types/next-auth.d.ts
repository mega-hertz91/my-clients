// types/next-auth.d.ts
import 'next-auth';
import { DefaultSession } from 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      role: 'admin' | 'master';
      username: string | null;
      avatarUrl: string | null;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    email: string;
    role: 'admin' | 'master';
    username: string | null;
    avatarUrl: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    email: string;
    role: 'admin' | 'master';
    username: string | null;
    avatarUrl: string | null;
  }
}
