import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import { loadConfig, type Config } from "../config.js";
import { openDb, type Db } from "../db/connection.js";
import { runMigrations } from "../db/migrate.js";

export function testConfig(env: NodeJS.ProcessEnv = {}): Config {
  return loadConfig({
    NODE_ENV: "test",
    DATABASE_PATH: ":memory:",
    JWT_SECRET: "test-secret-test-secret-0123456789",
    ...env,
  });
}

export function freshDb(): Db {
  const db = openDb(":memory:");
  runMigrations(db);
  return db;
}

export async function buildTestApp(): Promise<{ app: FastifyInstance; db: Db }> {
  const db = freshDb();
  const app = await buildApp(testConfig(), { db });
  return { app, db };
}
