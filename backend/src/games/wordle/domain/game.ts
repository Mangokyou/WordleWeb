import type { GameStatus, Guess, GameSnapshot } from "./types.js";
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

    /**
     * Exports the minimal state required to reconstruct the game.
     *
     * The snapshot contains the secret solution and is intended
     * for internal persistence only. It must not be exposed
     * directly through public API responses.
     *
     * @returns An independent snapshot of the game state.
     */

    public toSnapshot(): GameSnapshot {
        const guessedWords = this.#guesses.map(guess => guess.word)

        return {
            id: this.#id,
            solution: this.#solution,
            guesses: guessedWords
        }
    }

    /**
     * Reconstructs a game from a previously exported snapshot
     * by replaying its recorded guesses in chronological order.
     *
     * The solution and guesses are normalized and validated using
     * the current domain rules. Letter evaluations, game status,
     * and attempt counters are reconstructed automatically.
     *
     * The restored game is independent of the provided snapshot.
     * If reconstruction fails, no partially restored game is returned.
     *
     * @param snapshot - The structurally valid game snapshot to restore.
     * @returns A new Game instance with the reconstructed state.
     * @throws {InvalidWordError} If the solution or any processed guess
     * has an invalid word format.
     * @throws {GameAlreadyFinishedError} If the snapshot contains
     * additional guesses after the game has ended.
     */

    public static restore(snapshot: GameSnapshot): Game {
        const restoredGame = Game.create(snapshot.id, snapshot.solution)

        for (const guess of snapshot.guesses) {
            restoredGame.submitGuess(guess)
        }

        return restoredGame
    }
}
