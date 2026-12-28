import {beforeEach, describe, expect, it } from "vitest";
import {Game} from "./game.js"
import { MAX_ATTEMPTS } from "./constants.js";
import { GameAlreadyFinishedError, InvalidWordError } from "./errors.js";
import type { GameSnapshot, GameStatus } from "./types.js";

type RoundTripTestCase = {
    readonly name: string;
    readonly guesses: readonly string[];
    readonly expectedStatus: GameStatus;
};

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


describe("Exporting game snapshots", () => {

    let newGame: Game

    beforeEach(() => {
        newGame = Game.create("game-001", "APPLE")
    });

    it("Exports a minimal snapshot of a new game", () => {
        const snapshot = newGame.toSnapshot()

        expect(snapshot).toStrictEqual({
            id: "game-001",
            solution: "APPLE",
            guesses: []
        })
    }),

    it("Exports submitted words in chronological order", () => {
        newGame.submitGuess("  crane  ")
        newGame.submitGuess("PLANT")
        newGame.submitGuess("APPLE")

        const snapshot = newGame.toSnapshot()

        expect(snapshot).toStrictEqual({
            id: "game-001",
            solution: "APPLE",
            guesses: ["CRANE", "PLANT", "APPLE"] 
        })
    }),

    it("Protects game state from snapshot mutations", () => {
        newGame.submitGuess("CRANE")
        
        const snapshot = newGame.toSnapshot()
        const guesses = snapshot.guesses

        expect(Reflect.set(snapshot, "id", "game-002")).toBe(true)
        expect(Reflect.set(snapshot, "solution", "CRANE")).toBe(true)
        expect(Reflect.set(guesses, 0, "PLANT")).toBe(true)
        expect(Reflect.set(guesses, "length", 5)).toBe(true)

        expect(newGame.id).toBe("game-001")
        expect(newGame.guesses[0]?.word).toBe("CRANE")
        expect(newGame.guesses.length).toBe(1)

        newGame.submitGuess("APPLE")

        expect(newGame.status).toBe("won")
    })

    it("Rejects snapshots with guesses after winning", () => {
        const snapshot: GameSnapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: ["APPLE", "CRANE"]
        };

        expect(() => Game.restore(snapshot))
            .toThrow(GameAlreadyFinishedError);
    });
});

describe("Restoring game from snapshots", () => {
    let newGame: Game

    it("Restores a running game", () => {
        const snapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: ["CRANE","PLANT"]
        }

        newGame = Game.restore(snapshot)

        expect(newGame.id).toBe("game-001")
        expect(newGame.status).toBe("running")
        expect(newGame.attemptsUsed).toBe(2)
        expect(newGame.remainingAttempts).toBe(MAX_ATTEMPTS-2)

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
            },
            {
                word: "PLANT",
                evaluations: [
                    { letter: "P", status: "present" },
                    { letter: "L", status: "present" },
                    { letter: "A", status: "present" },
                    { letter: "N", status: "absent" },
                    { letter: "T", status: "absent" }
                ]
            }            
            
        ])

        newGame.submitGuess("APPLE")
        expect(newGame.status).toBe("won")
    })

    it("Restores a won game", () => {
        const snapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: ["CRANE","APPLE"]
        }

        newGame = Game.restore(snapshot)

        expect(newGame.status).toBe("won")
        expect(newGame.attemptsUsed).toBe(2)

        expect(() => newGame.submitGuess("CRANE")).toThrow(GameAlreadyFinishedError)
    })

    it("Restores a lost game", () => {
        const snapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: Array(MAX_ATTEMPTS).fill("CRANE")
        }

        newGame = Game.restore(snapshot)

        expect(newGame.status).toBe("lost")
        expect(newGame.remainingAttempts).toBe(0)

        expect(() => newGame.submitGuess("CRANE")).toThrow(GameAlreadyFinishedError)
    })

    it("Rejects snapshots with invalid guesses", () => {
        const snapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: ["CRANE","12345"]
        }
        
        expect(() => Game.restore(snapshot)).toThrow(InvalidWordError)
    })

    it("Rejects snapshots with invalid solution", () => {
        const snapshot = {
            id: "game-001",
            solution: "12345",
            guesses: ["CRANE","APPLE"]
        }
        
        expect(() => Game.restore(snapshot)).toThrow(InvalidWordError)
    })

    it("Rejects snapshots exceeding the attempt limit", () => {
        const snapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: Array(MAX_ATTEMPTS + 1).fill("CRANE")
        }

        expect(() => Game.restore(snapshot)).toThrow(GameAlreadyFinishedError)
    })

    it("Protects restored games from snapshot mutations", () => {
        const words = ["CRANE"];

        const snapshot: GameSnapshot = {
            id: "game-001",
            solution: "APPLE",
            guesses: words
        };

        newGame = Game.restore(snapshot)

        words.push("APPLE")
        words[0] = "PLANT"

        expect(snapshot.guesses[0]).toBe("PLANT")
        expect(newGame.guesses.length).toBe(1)
        expect(newGame.guesses[0]?.word).toBe("CRANE")
    })
});

describe("Round-Trip-Tests", () => {

    const testCases: RoundTripTestCase[] = [
        {
            name: "New game",
            guesses: [],
            expectedStatus: "running"
        },
        {
            name: "Running game",
            guesses: ["CRANE","PLANT"],
            expectedStatus: "running"
        },
        {
            name: "Won game",
            guesses: ["CRANE","APPLE"],
            expectedStatus: "won"
        },
        {
            name: "Lost Game",
            guesses: Array(MAX_ATTEMPTS).fill("CRANE"),
            expectedStatus: "lost"
        },
    ]

    it.each(testCases)("$name", ({guesses, expectedStatus}) => {
        const originalGame = Game.create("game-001", "APPLE")

        for (const guess of guesses) {
            originalGame.submitGuess(guess)
        }

        const restoredGame = Game.restore(originalGame.toSnapshot())
        
        expect(restoredGame).toBeInstanceOf(Game)
        expect(restoredGame).not.toBe(originalGame)

        expect(restoredGame.toSnapshot())
            .toStrictEqual(originalGame.toSnapshot())

        expect(restoredGame.guesses)
            .toStrictEqual(originalGame.guesses)
        
        expect(restoredGame.status).toBe(expectedStatus)

        expect(restoredGame.attemptsUsed)
            .toBe(originalGame.attemptsUsed)
        
        expect(restoredGame.remainingAttempts)
            .toBe(originalGame.remainingAttempts)
    })
})