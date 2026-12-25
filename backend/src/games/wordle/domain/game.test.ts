import {beforeEach, describe, expect, it } from "vitest";
import {Game} from "./game.js"
import { MAX_ATTEMPTS } from "./constants.js";
import { GameAlreadyFinishedError, InvalidWordError } from "./errors.js";

describe("Initialising Game Class", () => {
    let newGame: Game

    beforeEach(() => {
        newGame = Game.create("game-001", "APPLE")
    });

    it("Creates a game with the given ID", () => {
        const id = newGame.id;

        expect(id).toBe("game-001")
    });
    it("Starts with running status", () => {
        const status = newGame.status

        expect(status).toBe("running")
    });
    it("Starts without guesses", () => {
        const guesses = newGame.guesses

        expect(guesses).toStrictEqual([])
    });
    it("Starts with zero attempts used", () => {
        const attemptsUsed = newGame.attemptsUsed;

        expect(attemptsUsed).toBe(0)
    });
    it("Starts with all attempts remaining", () => {
        const remainingAttempts = newGame.remainingAttempts

        expect(remainingAttempts).toBe(MAX_ATTEMPTS)
    });
    it("Creates independent game instances", () => {
        const newGame_2 = Game.create("game-002", "APPLE")

        expect(newGame).not.toBe(newGame_2)
        expect(newGame.id).toBe("game-001")
        expect(newGame_2.id).toBe("game-002")
    });
})


describe("Submitting Guess", () => {

    let newGame: Game

    beforeEach(() => {
        newGame = Game.create("game-001", "APPLE")
    });

    it("Stores an evaluated guess", () => {
        newGame.submitGuess("CRANE")

        expect(newGame.guesses).toStrictEqual([
            {
                word: "CRANE",
                evaluations: [
                    { letter: "C", status: "absent" },
                    { letter: "R", status: "absent" },
                    { letter: "A", status: "present" },
                    { letter: "N", status: "absent" },
                    { letter: "E", status: "correct" }
                ]
            }
        ]);
    });

    it("Updates attempt counters", () => {
        newGame.submitGuess("CRANE")

        expect(newGame.attemptsUsed).toBe(1);
        expect(newGame.remainingAttempts).toBe(MAX_ATTEMPTS - 1)
    });

    it("Remains running after an incorrect guess", () => {
        newGame.submitGuess("CRANE")

        expect(newGame.status).toBe("running")
    });

    it("Wins after guessing the solution", () => {
        newGame.submitGuess("APPLE")

        expect(newGame.status).toBe("won")
    });
    

    it("Loses after exhausting all attempts", () => {
        for(let i = 0; i < MAX_ATTEMPTS; i++){
            newGame.submitGuess("CRANE");
        }

        expect(newGame.status).toBe("lost")
        expect(newGame.remainingAttempts).toBe(0)
        expect(newGame.attemptsUsed).toBe(MAX_ATTEMPTS)
        expect(newGame.guesses).toHaveLength(MAX_ATTEMPTS);
    });

    it("Wins on the last attempt", () => {
        for(let i = 0; i < MAX_ATTEMPTS-1; i++){
            newGame.submitGuess("CRANE");
        }

        newGame.submitGuess("APPLE")

        expect(newGame.status).toBe("won")
        expect(newGame.remainingAttempts).toBe(0)
        expect(newGame.attemptsUsed).toBe(MAX_ATTEMPTS)

    });

    it("Reject guesses after winning", () => {
        newGame.submitGuess("APPLE")

        const guessesBefore = newGame.guesses;

        expect(() => newGame.submitGuess("CRANE")).toThrow(GameAlreadyFinishedError)
        expect(newGame.guesses).toStrictEqual(guessesBefore);
        expect(newGame.attemptsUsed).toBe(1)
        expect(newGame.status).toBe("won")
    });

    it("Reject guesses after losing", () => {
        for(let i = 0; i < MAX_ATTEMPTS; i++){
            newGame.submitGuess("CRANE");
        }

        const guessesBefore = newGame.guesses;

        expect(() => newGame.submitGuess("APPLE")).toThrow(GameAlreadyFinishedError)
        expect(newGame.guesses).toStrictEqual(guessesBefore);
        expect(newGame.attemptsUsed).toBe(MAX_ATTEMPTS)
        expect(newGame.status).toBe("lost")
    });

    it("Keeps game instances independent", () => {
        const newGame_2 = Game.create("game-002", "APPLE")

        newGame.submitGuess("CRANE")

        expect(newGame.attemptsUsed).toBe(1)
        expect(newGame_2.attemptsUsed).toBe(0)
        expect(newGame.remainingAttempts).toBe(MAX_ATTEMPTS - 1)
        expect(newGame_2.remainingAttempts).toBe(MAX_ATTEMPTS)
        expect(newGame_2.guesses).toStrictEqual([]);
    });

    it("Protects internal guesses from external mutation", () => {
        newGame.submitGuess("CRANE")

        const guesses = newGame.guesses;
        const guess = guesses[0];
        const evaluation = guess?.evaluations[0];

        const guessesBefore = structuredClone(newGame.guesses);

        if(!guess || !evaluation){
            throw new Error("Expected a guess with letter evaluations")
        }
        

        expect(Reflect.set(guess, "word", "PLANT")).toBe(true)
        expect(Reflect.set(evaluation, "letter", "X")).toBe(true)
        expect(Reflect.set(evaluation, "status", "correct")).toBe(true)

        expect(guess.word).toBe("PLANT")
        expect(guess.evaluations[0]?.letter).toBe("X")
        expect(guess.evaluations[0]?.status).toBe("correct")

        expect(Reflect.set(guesses, "length", 0)).toBe(true);
        expect(guesses).toHaveLength(0);

        expect(Reflect.set(guess.evaluations, "length", 0)).toBe(true);
        expect(guess.evaluations).toHaveLength(0);
        
        expect(newGame.guesses).toStrictEqual(guessesBefore)
    })
})


describe("Normalizing words", () => {
    let newGame: Game

    it("Normalizes the solution on creation", () => {
        newGame = Game.create("game-001", "  apple  ")
        newGame.submitGuess("APPLE")

        expect(newGame.status).toBe("won")
    });

    it("Rejects invalid solutions", () => {
        expect(() => Game.create("game-001", "12345")).toThrow(InvalidWordError);
    });

    it("Normalizes submitted guesses", () => {
        newGame = Game.create("game-001", "APPLE")
        newGame.submitGuess("  crane  ")

        expect(newGame.guesses).toStrictEqual([
            {
                word: "CRANE",
                evaluations: [
                    { letter: "C", status: "absent" },
                    { letter: "R", status: "absent" },
                    { letter: "A", status: "present" },
                    { letter: "N", status: "absent" },
                    { letter: "E", status: "correct" }
                ]
            }
        ]);

    });

    it("Wins with a non-normalized guess", () => {
        newGame = Game.create("game-001", "APPLE")
        newGame.submitGuess(" aPpLe ")

        expect(newGame.status).toBe("won")
        expect(newGame.attemptsUsed).toBe(1)
    });

    it("Rejects invalid guesses without changing game state", () => {
        newGame = Game.create("game-001", "APPLE")
        newGame.submitGuess("CRANE")
        const guessesBefore = newGame.guesses;

        expect(() => newGame.submitGuess("12345")).toThrow(InvalidWordError)
        expect(newGame.status).toBe("running")
        expect(newGame.attemptsUsed).toBe(1)
        expect(newGame.remainingAttempts).toBe(MAX_ATTEMPTS - 1)
        expect(newGame.guesses).toStrictEqual(guessesBefore)
    });

    it("Prioritizes finished game validation", () => {
        newGame = Game.create("game-001", "APPLE")
        newGame.submitGuess("APPLE")
        expect(() => newGame.submitGuess("12345")).toThrow(GameAlreadyFinishedError)
    });

})