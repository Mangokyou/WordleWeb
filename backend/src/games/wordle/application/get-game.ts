import type { GameStatus, Guess } from "../domain/types.js";
import { GameNotFoundError } from "./errors.js";
import type { GameRepository } from "./game-repository.js";

export type GameState = {
  gameId: string;
  status: GameStatus;
  remainingAttempts: number;
  guesses: readonly Guess[];
};

export async function getGame(
  repository: GameRepository,
  gameId: string,
): Promise<GameState> {
  const foundGame = await repository.findById(gameId);

  if (foundGame === undefined) {
    throw new GameNotFoundError("Game not found");
  }

  return {
    gameId: foundGame.id,
    status: foundGame.status,
    remainingAttempts: foundGame.remainingAttempts,
    guesses: foundGame.guesses,
  };
}
