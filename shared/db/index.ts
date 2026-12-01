import 'server-only';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL!;

// Предотвращаем создание лишних пулов соединений при hot-reload в Next.js dev-режиме
const globalForSql = globalThis as unknown as { sql: ReturnType<typeof postgres> | undefined };

export const sql =
  globalForSql.sql ??
  postgres(connectionString, {
    transform: postgres.camel,
    types: {
      // OID 1082 = PostgreSQL DATE -> возвращаем как строку 'YYYY-MM-DD' без сдвига таймзоны
      date: {
        to: 1082,
        from: [1082],
        serialize: (x: string) => x,
        parse: (x: string) => x,
      },
    },
  });

if (process.env.NODE_ENV !== 'production') globalForSql.sql = sql;
