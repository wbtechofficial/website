import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/base/config/env";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pgClient: ReturnType<typeof postgres> | undefined;
};

/**
 * Supabase Supavisor transaction pooler (port 6543) does not support
 * prepared statements across pooled connections, so `prepare: false` is required.
 */
const client =
  globalForDb.pgClient ??
  postgres(env.DATABASE_URL, {
    prepare: false,
    max: env.NODE_ENV === "production" ? 10 : 5,
  });

if (env.NODE_ENV !== "production") {
  globalForDb.pgClient = client;
}

export const db = drizzle({ client, relations: schema.relations });
export type Database = typeof db;
