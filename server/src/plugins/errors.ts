import type { FastifyInstance, FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { hasZodFastifySchemaValidationErrors, ResponseSerializationError } from "@fastify/type-provider-zod";
import { HttpError } from "../lib/http-error.js";

function clientErrorCode(status: number): string {
  switch (status) {
    case 404:
      return "not_found";
    case 413:
      return "payload_too_large";
    case 415:
      return "unsupported_media_type";
    case 429:
      return "rate_limited";
    default:
      return "bad_request";
  }
}

function statusOf(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) return undefined;
  return typeof error.statusCode === "number" ? error.statusCode : undefined;
}

const errorHandling: FastifyPluginAsync = async (app) => {
  app.setErrorHandler((error: unknown, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      return reply.code(400).send({ error: "validation_error", message: error.validation[0]?.message });
    }
    if (error instanceof HttpError) {
      return reply.code(error.statusCode).send({ error: error.errorCode, message: error.message });
    }
    const status = statusOf(error);
    if (status !== undefined && status >= 400 && status < 500) {
      if (status === 429) return reply.code(429).send({ error: "rate_limited" });
      const message = error instanceof Error ? error.message : undefined;
      return reply.code(status).send({ error: clientErrorCode(status), message });
    }
    if (error instanceof ResponseSerializationError) {
      request.log.error(`${request.method} ${request.url}: the reply does not match its response schema`);
    } else {
      request.log.error({ err: error }, `${request.method} ${request.url}: unhandled error`);
    }
    return reply.code(500).send({ error: "internal_error" });
  });
};

export const errors = fp(errorHandling, { name: "errors" });

export function setRateLimitedNotFound(
  app: FastifyInstance,
  handler: (request: FastifyRequest, reply: FastifyReply) => unknown,
): void {
  app.setNotFoundHandler({ preHandler: app.rateLimit({ max: 60, timeWindow: "1 minute" }) }, handler);
}

export function jsonNotFound(_request: FastifyRequest, reply: FastifyReply): FastifyReply {
  return reply.code(404).send({ error: "not_found" });
}
