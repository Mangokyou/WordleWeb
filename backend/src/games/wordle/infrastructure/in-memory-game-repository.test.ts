import { describe, expect, it, beforeEach } from "vitest";
import { InMemoryGameRepository } from "./in-memory-game-repository.js";
import { Game } from "../domain/game.js";

describe("InMemoryRepository", () => {
  let newGame: Game;
  let memoryRepository: InMemoryGameRepository;

  beforeEach(async () => {
    newGame = Game.create("game-001", "APPLE");
    memoryRepository = new InMemoryGameRepository();
    await memoryRepository.save(newGame);
  });

  it("Returns undefined for an unknown game ID", async () => {
    expect(await memoryRepository.findById("game-002")).toBe(undefined);
    expect(await memoryRepository.findById("game-001")).toStrictEqual(newGame);
  });

  it("Persists changes to a loaded game only after saving it again", async () => {
    const loadedGame = await memoryRepository.findById("game-001");
    if (loadedGame === undefined) throw new Error("Game not found");

    loadedGame.submitGuess("CRANE");

    let savedGame = await memoryRepository.findById("game-001");
    expect(savedGame?.attemptsUsed).toBe(0);

    await memoryRepository.save(loadedGame);
    savedGame = await memoryRepository.findById("game-001");
    expect(savedGame?.attemptsUsed).toBe(1);
  });
});
