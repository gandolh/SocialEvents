import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { serializerCompiler, validatorCompiler } from "@fastify/type-provider-zod";
import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import type { Config } from "./config.js";
import { openDb, type Db } from "./db/connection.js";
import { runMigrations } from "./db/migrate.js";
import { authRoutes } from "./features/auth/index.js";
import { createDepartmentsStore, departmentRoutes } from "./features/departments/index.js";
import { createEventsStore, eventRoutes } from "./features/events/index.js";
import { healthRoutes } from "./features/health/index.js";
import { createWeather, integrationRoutes } from "./features/integrations/index.js";
import { createMailer, createNotificationsStore, notificationRoutes } from "./features/notifications/index.js";
import { createRatingsStore, ratingRoutes } from "./features/ratings/index.js";
import { createUsersStore, userRoutes } from "./features/users/index.js";
import { createAuth } from "./plugins/auth/index.js";
import { clientStatic } from "./plugins/client-static.js";
import { errors, jsonNotFound, setRateLimitedNotFound } from "./plugins/errors.js";

type ServerOptions = Pick<FastifyServerOptions, "logger" | "trustProxy" | "connectionTimeout" | "requestTimeout">;

export interface BuildAppOptions {
  server?: ServerOptions;
  clientDist?: string;
  db?: Db;
}

export async function buildApp(config: Config, options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify(options.server);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  const db = options.db ?? openDb(config.databasePath);
  const applied = runMigrations(db);
  if (applied.length) app.log.info(`[migrate] applied: ${applied.join(", ")}`);
  app.addHook("onClose", async () => {
    db.close();
  });

  await app.register(errors);

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cookie);
  if (config.clientOrigin) {
    await app.register(cors, {
      origin: config.clientOrigin,
      credentials: true,
    });
  }
  await app.register(rateLimit, { global: false });

  const users = createUsersStore(db);
  const departments = createDepartmentsStore(db);
  const events = createEventsStore(db);
  const ratings = createRatingsStore(db);
  const notifications = createNotificationsStore(db);
  const mailer = createMailer(config.smtp, app.log);
  const weather = createWeather(config.weather);
  const auth = createAuth(config);
  const context = {
    users,
    departments,
    events,
    ratings,
    notifications,
    mailer,
    weather,
    auth,
    eventExists: (id: string) => events.findSummaryById(id) !== null,
    userExists: (id: string) => users.findById(id) !== null,
  };

  await app.register(healthRoutes);
  await app.register(authRoutes, context);
  await app.register(userRoutes, context);
  await app.register(departmentRoutes, context);
  await app.register(eventRoutes, context);
  await app.register(ratingRoutes, context);
  await app.register(notificationRoutes, context);
  await app.register(integrationRoutes, context);

  if (options.clientDist) await app.register(clientStatic, { root: options.clientDist });
  else setRateLimitedNotFound(app, jsonNotFound);

  return app;
}
