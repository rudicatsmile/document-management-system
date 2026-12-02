import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@/db/schema";
import { getDatabaseUrl } from "@/lib/env";

const globalForDb = globalThis as unknown as {
  arsipPool?: mysql.Pool;
};

export const pool =
  globalForDb.arsipPool ??
  mysql.createPool({
    uri: getDatabaseUrl(),
    connectionLimit: 10,
    waitForConnections: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.arsipPool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });
