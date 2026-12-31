export class GameNotFoundError extends Error {
  constructor(message: string) {
    super(message);

    this.name = "GameNotFoundError";
  }
}
