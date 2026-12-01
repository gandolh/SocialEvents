import type { FastifyPluginAsync } from "fastify";
import fastifyStatic from "@fastify/static";
import { jsonNotFound, setRateLimitedNotFound } from "./errors.js";

export interface ClientStaticOptions {
  root: string;
}

export const clientStatic: FastifyPluginAsync<ClientStaticOptions> = async (app, { root }) => {
  await app.register(fastifyStatic, { root });
  setRateLimitedNotFound(app, (request, reply) => {
    if (request.url.startsWith("/api")) return jsonNotFound(request, reply);
    return reply.sendFile("index.html");
  });
};
