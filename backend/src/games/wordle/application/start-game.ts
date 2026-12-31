import type { GameRepository } from "./game-repository.js";
import { Game } from "../domain/game.js";

export async function startGame(
  repository: GameRepository,
  gameId: string,
  solution: string,
): Promise<{ gameId: string }> {

  const newGame = Game.create(gameId, solution);
  await repository.save(newGame)

  return {gameId}
}
