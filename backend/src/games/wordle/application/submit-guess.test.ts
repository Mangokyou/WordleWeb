import { it, expect, describe, beforeEach, vi } from "vitest";
import { submitGuess } from "./submit-guess.js";
import { Game } from "../domain/game.js";
import { InMemoryGameRepository } from "../infrastructure/in-memory-game-repository.js";
import { GameNotFoundError } from "./errors.js";
import { GameAlreadyFinishedError } from "../domain/errors.js";

describe("submitGuess", () => {
  let newGame: Game;
  let memoryRepository: InMemoryGameRepository;

  beforeEach(async () => {
    newGame = Game.create("game-001", "APPLE");
    memoryRepository = new InMemoryGameRepository();
  });

  it("Returns the evaluated guess and saves the updated game", async () => {
    await memoryRepository.save(newGame);
    const result = await submitGuess(memoryRepository, "game-001", "CRANE");

    expect(result.gameId).toBe("game-001");
    expect(result.status).toBe("running");

    expect(result.guess).toStrictEqual({
      word: "CRANE",
      evaluations: [
        { letter: "C", status: "absent" },
        { letter: "R", status: "absent" },
        { letter: "A", status: "present" },
        { letter: "N", status: "absent" },
        { letter: "E", status: "correct" },
      ],
    });

    const loadedResult = await memoryRepository.findById("game-001");

    if (loadedResult === undefined) throw new Error("Game not found!");

    expect(result.guess).toStrictEqual(loadedResult.guesses[0]);
    expect(result.remainingAttempts).toBe(5);
    expect(loadedResult.attemptsUsed).toBe(1);
    expect(loadedResult.status).toBe("running");
  });

  (it("Rejects an unknown game ID without saving", async () => {
    const saveSpy = vi.spyOn(memoryRepository, "save");

    const promise = submitGuess(memoryRepository, "missing-game", "CRANE");
    await expect(promise).rejects.toThrow(GameNotFoundError);

    expect(saveSpy).not.toHaveBeenCalled();
  }),
    it("Rejects a guess after the game ends without saving", async () => {
      newGame.submitGuess("APPLE");
      await memoryRepository.save(newGame);

      const saveSpy = vi.spyOn(memoryRepository, "save");
      const promise = submitGuess(memoryRepository, "game-001", "CRANE");
      await expect(promise).rejects.toThrow(GameAlreadyFinishedError);

      expect(saveSpy).not.toHaveBeenCalled();

      const loadedGame = await memoryRepository.findById("game-001");
      expect(loadedGame?.status).toBe("won");
      expect(loadedGame?.attemptsUsed).toBe(1);
    }));
});
