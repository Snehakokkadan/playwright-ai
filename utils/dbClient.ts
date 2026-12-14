import dotenv from 'dotenv';
import mysql, { ExecuteValues, FieldPacket, QueryResult } from 'mysql2/promise';

dotenv.config();

export async function executeQuery<T extends QueryResult = QueryResult>(
  sql: string,
  params: readonly ExecuteValues[] = [],
): Promise<[T, FieldPacket[]]> {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    return await connection.execute<T>(sql, [...params]);
  } finally {
    await connection.end();
  }
}
