import type { GameStatus, Guess } from "./types.js";
import { MAX_ATTEMPTS } from "./constants.js";
import { evaluateGuess } from "./evaluate-guess.js";
import { GameAlreadyFinishedError} from "./errors.js";
import { normalizeAndValidateWord } from "./word.js";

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
        const normalizedSolution = normalizeAndValidateWord(solution);
        return new Game(id,normalizedSolution);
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
    
    /**
     * Submits a guess to the game and updates its state.
     *
     * The submitted word is normalized and validated before
     * evaluation. Invalid guesses do not consume an attempt
     * or modify the game state.
     *
     * Exact word matches take priority over exhausting the
     * remaining attempts, allowing a win on the final attempt.
     *
     * @param word - The word submitted by the player.
     * @throws {GameAlreadyFinishedError} If the game has already ended.
     * @throws {InvalidWordError} If the word has an invalid format.
     */

    submitGuess(word: string): void {

        if(this.#status !== "running"){
            throw new GameAlreadyFinishedError();
        }

        const normalizedWord = normalizeAndValidateWord(word);

        const evaluations = evaluateGuess(this.#solution, normalizedWord)

        this.#guesses.push({
            word: normalizedWord,
            evaluations
        });
        
        if (normalizedWord === this.#solution){
            this.#status = "won";
            return;
        }

        if (this.remainingAttempts === 0){
            this.#status = "lost";
        }
    }
}
