import type { Game } from "../domain/game.js";

export interface GameRepository {
  findById(id: string): Promise<Game | undefined>;
  save(game: Game): Promise<void>;
}
