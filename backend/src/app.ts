import Fastify from "fastify";
import type { FastifyInstance } from "fastify";

type PracticeRoute = {
  Params: {
    gameId: string;
  };
  Querystring: {
    includeHistory?: string;
  };
  Reply: {
    200: {
      gameId: string;
      includeHistory: boolean;
    };
    400: { message: string };
  };
};

/**
 * Creates and configures a new Fastify application instance
 * without starting the HTTP server.
 *
 * @param enableLogging - Whether application logging is enabled.
 * @returns The configured Fastify application.
 */

export function buildApp(enableLogging = false): FastifyInstance {
  const app = Fastify({
    logger: enableLogging,
  });

  app.get("/health", () => {
    return {
      status: "ok",
    };
  });

  app.get<PracticeRoute>("/practice/:gameId", (request, reply) => {
    const includeHistory = request.query.includeHistory;

    if (
      includeHistory !== undefined &&
      includeHistory !== "true" &&
      includeHistory !== "false"
    ) {
      reply.code(400).send({ message: "includeHistory must be true or false" });
      return;
    }

    reply.code(200).send({
      gameId: request.params.gameId,
      includeHistory: includeHistory === "true",
    });
    return;
  });

  return app;
}
