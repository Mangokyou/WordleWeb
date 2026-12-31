import Fastify from "fastify";
import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { InMemoryGameRepository } from "./games/wordle/infrastructure/in-memory-game-repository.js";
import { startGame } from "./games/wordle/application/start-game.js";
import { getGame } from "./games/wordle/application/get-game.js";
import type { GameState } from "./games/wordle/application/get-game.js";
import { GameNotFoundError } from "./games/wordle/application/errors.js";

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

type CreateRoute = {
  Reply: {
    201: {
      gameId: string;
    };
  };
};

type GetRoute = {
  Params: {
    gameId: string;
  };
  Reply: {
    200: GameState;
    404: { message: string };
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
  const memoryRepository = new InMemoryGameRepository();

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

  app.post<CreateRoute>("/games", async (_request, reply) => {
    const result = await startGame(memoryRepository, randomUUID(), "APPLE");

    reply.code(201).send(result);
  });

  app.get<GetRoute>("/games/:gameId", async (request, reply) => {
    try {
      const gameState = await getGame(memoryRepository, request.params.gameId);
      reply.code(200).send( gameState );
    } catch (error) {
      if(error instanceof GameNotFoundError){
        reply.code(404).send({ message: "Game not found" });
        return
      }

      throw error;
    }
  });

  return app;
}
