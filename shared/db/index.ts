import 'server-only';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL!;

// Предотвращаем создание лишних пулов соединений при hot-reload в Next.js dev-режиме
const globalForSql = globalThis as unknown as { sql: ReturnType<typeof postgres> | undefined };

export const sql = postgres(connectionString, {
  transform: postgres.camel,
  types: {
    // OID 1082 = PostgreSQL DATE -> возвращаем как строку 'YYYY-MM-DD' без сдвига таймзоны
    date: {
      to: 1082,
      from,
      serialize: (x: string) => x,
      parse: (x: string) => x,
    },
  },
});
