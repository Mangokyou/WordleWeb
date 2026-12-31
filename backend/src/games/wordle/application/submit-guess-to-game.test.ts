import { beforeEach, describe, expect, it } from "vitest";
import { Game } from "../domain/game.js";
import { submitGuessToGame } from "./submit-guess-to-game.js";
import { GameAlreadyFinishedError } from "../domain/errors.js";

describe("Submitting guess", () => {
  let newGame: Game;

  beforeEach(() => {
    newGame = Game.create("game-001", "APPLE");
  });

  it("Submit a valid incorrect guess", () => {
    const answer = submitGuessToGame(newGame, "CRANE");

    expect(answer.status).toBe("running");
    expect(answer.remainingAttempts).toBe(5);
    expect(answer.gameId).toBe("game-001");

    expect(answer.guess).toStrictEqual({
      word: "CRANE",
      evaluations: [
        { letter: "C", status: "absent" },
        { letter: "R", status: "absent" },
        { letter: "A", status: "present" },
        { letter: "N", status: "absent" },
        { letter: "E", status: "correct" },
      ],
    });
  });

  it("Submit guess on a finished game", () => {
    newGame.submitGuess("APPLE");

    expect(() => submitGuessToGame(newGame, "APPLE")).toThrow(
      GameAlreadyFinishedError,
    );
    expect(newGame.status).toBe("won");
    expect(newGame.attemptsUsed).toBe(1);
  });
});
