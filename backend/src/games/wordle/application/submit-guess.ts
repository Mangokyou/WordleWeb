import type { GameRepository } from "./game-repository.js";
import {
  submitGuessToGame,
  type SubmitGuessResult,
} from "./submit-guess-to-game.js";
import { GameNotFoundError } from "./errors.js";

export async function submitGuess(
  repository: GameRepository,
  gameId: string,
  word: string,
): Promise<SubmitGuessResult> {
  const game = await repository.findById(gameId);

  if (game === undefined) {
    throw new GameNotFoundError("Game not found");
  }

  const result = submitGuessToGame(game, word);
  await repository.save(game);

  return result;
}
