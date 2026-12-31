import type { Guess, GameStatus } from "../domain/types.js";
import type { Game } from "../domain/game.js";

export type SubmitGuessResult = {
  gameId: string;
  guess: Guess;
  status: GameStatus;
  remainingAttempts: number;
};

export function submitGuessToGame(game: Game, word: string): SubmitGuessResult {
  game.submitGuess(word);

  const guess = game.guesses.at(-1);

  if (guess === undefined) {
    throw new Error("Expected a guess after submitting a word");
  }

  return {
    gameId: game.id,
    guess: guess,
    status: game.status,
    remainingAttempts: game.remainingAttempts,
  };
}
