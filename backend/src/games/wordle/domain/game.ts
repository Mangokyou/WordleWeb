import type { GameStatus, Guess } from "./types.js";
import { MAX_ATTEMPTS } from "./constants.js";
import { evaluateGuess } from "./evaluate-guess.js";
import { GameAlreadyFinishedError } from "./errors.js";

export class Game {
    readonly #id : string;
    readonly #solution: string;
    readonly #guesses: Guess[];
    #status: GameStatus;

    private constructor(id: string, solution: string){
        this.#id = id;
        this.#solution = solution;
        this.#guesses = [];
        this.#status = "running";
    }

    public static create(id: string, solution: string): Game {
        return new Game(id,solution);
    }

    get id(): string {
        return this.#id
    }

    get status(): GameStatus {
        return this.#status;
    }

    get guesses(): readonly Guess[] {
        return structuredClone(this.#guesses);
    }

    get attemptsUsed(): number {
        return this.#guesses.length;
    }

    get remainingAttempts(): number {
        return MAX_ATTEMPTS - this.attemptsUsed;
    }

    submitGuess(word: string): void {

        if(this.#status !== "running"){
            throw new GameAlreadyFinishedError();
        }

        const evaluations = evaluateGuess(this.#solution, word)

        this.#guesses.push({
            word,
            evaluations
        });
        
        if (word === this.#solution){
            this.#status = "won";
            return;
        }

        if (this.remainingAttempts === 0){
            this.#status = "lost";
        }
    }
}
