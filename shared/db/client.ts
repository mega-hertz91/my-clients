import 'server-only';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL не задан в .env.local');
}

type CustomDbTypes = {
  date: string;
};

const globalForSql = globalThis as unknown as {
  sql: postgres.Sql<CustomDbTypes> | undefined;
};

export const sql: postgres.Sql<CustomDbTypes> =
  globalForSql.sql ??
  postgres(connectionString, {
    transform: postgres.camel,
    max: process.env.NODE_ENV === 'production' ? 10 : 5,
    idle_timeout: 20,
    types: {
      // OID 1082 = PostgreSQL DATE -> возвращаем как строку 'YYYY-MM-DD'
      date: {
        to: 1082,
        from: [1082],
        serialize: (x: string) => x,
        parse: (x: string) => x,
      },
    },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForSql.sql = sql;
}

export type DbClient =
  | postgres.Sql<CustomDbTypes>
  | postgres.TransactionSql<CustomDbTypes>;
