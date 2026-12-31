import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { FastifyInstance } from "fastify";
import { buildApp } from "./app.js";
import { MAX_ATTEMPTS } from "./games/wordle/domain/constants.js";

describe("HTTP application", () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it("Returns a succesful health response", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.statusCode).toBe(200);
  });

  it("Returns the expected health payload", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.json()).toStrictEqual({
      status: "ok",
    });
  });

  it("Returns a JSON content type", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.headers["content-type"]).toContain("application/json");
  });

  it("Returns 404 for unknown routes", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/notExisting",
    });

    expect(response.statusCode).toBe(404);
  });

  it("Returns 200 on successful request", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/practice/game-001",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toStrictEqual({
      gameId: "game-001",
      includeHistory: false,
    });
  });

  it("Returns includeHistory if true", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/practice/game-001?includeHistory=true",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toStrictEqual({
      gameId: "game-001",
      includeHistory: true,
    });
  });

  it("Returns includeHistory if false", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/practice/game-001?includeHistory=false",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toStrictEqual({
      gameId: "game-001",
      includeHistory: false,
    });
  });

  it("Catches invalid includeHistory value", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/practice/game-001?includeHistory=banana",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toStrictEqual({
      message: "includeHistory must be true or false",
    });
  });
});

describe("POST /games", () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it("Returns 201 with only the generated game ID", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/games",
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toStrictEqual({ gameId: expect.any(String) });
  });

  it("Generates a different game ID for each request", async () => {
    const firstResponse = await app.inject({
      method: "POST",
      url: "/games",
    });

    const secondResponse = await app.inject({
      method: "POST",
      url: "/games",
    });

    expect(firstResponse.json().gameId).not.toBe(secondResponse.json().gameId);
    expect(firstResponse.statusCode).toBe(201);
    expect(secondResponse.statusCode).toBe(201);
  });
});

describe("GET /games/:gameId", () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it("Returns 200 with the public state of a newly created game", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/games",
    });

    const gameState = await app.inject({
      method: "GET",
      url: `/games/${response.json().gameId}`,
    });

    expect(gameState.statusCode).toBe(200);
    expect(gameState.json()).toStrictEqual({
      gameId: response.json().gameId,
      status: "running",
      remainingAttempts: MAX_ATTEMPTS,
      guesses: [],
    });
  });

  it("Returns 404 for an unknown game ID", async () => {
    const gameState = await app.inject({
      method: "GET",
      url: `/games/unknownId`,
    });

    expect(gameState.statusCode).toBe(404);
    expect(gameState.json()).toStrictEqual({ message: "Game not found" });
  });
});
