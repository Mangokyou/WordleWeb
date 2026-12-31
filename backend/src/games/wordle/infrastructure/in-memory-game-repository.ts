import type { GameRepository } from "../application/game-repository.js";
import type { GameSnapshot } from "../domain/types.js";
import { Game } from "../domain/game.js";

export class InMemoryGameRepository implements GameRepository {
  readonly #snapshots = new Map<string, GameSnapshot>();

  async save(game: Game): Promise<void> {
    this.#snapshots.set(game.id, game.toSnapshot());
  }

  async findById(id: string): Promise<Game | undefined> {
    const snapshot = this.#snapshots.get(id);
    return snapshot !== undefined ? Game.restore(snapshot) : snapshot;
  }
}
