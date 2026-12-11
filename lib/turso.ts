import "server-only";
import { createClient, type Client } from "@libsql/client";

let client: Client | null = null;

/** Shared Turso client. Credentials come from the environment only. */
export function turso(): Client {
  if (client) return client;
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) throw new Error("TURSO_DATABASE_URL is not set");
  client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  return client;
}
