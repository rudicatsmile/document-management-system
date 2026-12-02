import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { getStorageDir } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbStatus = "ok";
  let tableStatus = "ok";

  try {
    await db.execute(sql`SELECT 1`);
  } catch (err) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code?: unknown }).code)
        : "DB_ERROR";
    dbStatus = code;
  }

  if (dbStatus === "ok") {
    try {
      await db.execute(sql`SELECT COUNT(*) AS total FROM pengguna`);
    } catch (err) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: unknown }).code)
          : "TABLE_ERROR";
      tableStatus = code;
    }
  } else {
    tableStatus = "skipped";
  }

  let storageStatus = "ok";
  try {
    const dir = getStorageDir();
    await fs.mkdir(dir, { recursive: true });
    await fs.access(dir, fs.constants.W_OK);
  } catch {
    storageStatus = "not_writable";
  }

  const ok =
    dbStatus === "ok" && tableStatus === "ok" && storageStatus === "ok";

  return NextResponse.json(
    {
      ok,
      node: process.version,
      db: dbStatus,
      tables: tableStatus,
      storage: storageStatus,
      envAppUrlSet: Boolean(process.env.APP_URL),
      envDatabaseUrlSet: Boolean(process.env.DATABASE_URL),
    },
    {
      status: ok ? 200 : 500,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
