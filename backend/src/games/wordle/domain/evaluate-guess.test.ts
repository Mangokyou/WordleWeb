import {describe, expect, it } from "vitest";
import { evaluateGuess } from "./evaluate-guess.js";
import type { LetterEvaluation } from "./types.js";

type EvaluationTestCase = {
    name: string,
    solution: string,
    guess: string,
    expected: readonly LetterEvaluation[]
}

describe("Evaluationg Guess", () => {
    const testCases: readonly EvaluationTestCase[] = [
        {
            name: "All letters correct",
            guess: "APPLE",
            solution: "APPLE",
            expected: [
                    { letter: 'A', status: 'correct' },
                    { letter: 'P', status: 'correct' },
                    { letter: 'P', status: 'correct' },
                    { letter: 'L', status: 'correct' },
                    { letter: 'E', status: 'correct' }
                ]
        },

        {
            name: "No matching letters",
            guess: "FROST",
            solution: "APPLE",
            expected: [
                    { letter: 'F', status: 'absent' },
                    { letter: 'R', status: 'absent' },
                    { letter: 'O', status: 'absent' },
                    { letter: 'S', status: 'absent' },
                    { letter: 'T', status: 'absent' }
                ]
        },

        {
            name: "Mixed evaluations",
            guess: "CRANE",
            solution: "APPLE",
            expected: [
                    { letter: 'C', status: 'absent' },
                    { letter: 'R', status: 'absent' },
                    { letter: 'A', status: 'present' },
                    { letter: 'N', status: 'absent' },
                    { letter: 'E', status: 'correct' }
                ]
        },

        {
            name: "Present and absent letters without correct matches",
            guess: "PLANT",
            solution: "APPLE",
            expected: [
                    { letter: 'P', status: 'present' },
                    { letter: 'L', status: 'present' },
                    { letter: 'A', status: 'present' },
                    { letter: 'N', status: 'absent' },
                    { letter: 'T', status: 'absent' }
                ]
        },

        {
            name: "Correct takes priority over present",
            guess: "PUPPY",
            solution: "APPLE",
            expected: [
                    { letter: 'P', status: 'present' },
                    { letter: 'U', status: 'absent' },
                    { letter: 'P', status: 'correct' },
                    { letter: 'P', status: 'absent' },
                    { letter: 'Y', status: 'absent' }
                ]
        },

        {
            name: "Too many occurences of a letter",
            guess: "ALLEY",
            solution: "APPLE",
            expected: [
                    { letter: 'A', status: 'correct' },
                    { letter: 'L', status: 'present' },
                    { letter: 'L', status: 'absent' },
                    { letter: 'E', status: 'present' },
                    { letter: 'Y', status: 'absent' }
                ]
        },

        {
            name: "Later correct match consumes the letter",
            guess: "EERIE",
            solution: "APPLE",
            expected: [
                    { letter: 'E', status: 'absent' },
                    { letter: 'E', status: 'absent' },
                    { letter: 'R', status: 'absent' },
                    { letter: 'I', status: 'absent' },
                    { letter: 'E', status: 'correct' }
                ]
        },

        {
            name: "Repeated present letters evaluated left to right",
            guess: "LLAMA",
            solution: "BALMY",
            expected: [
                    { letter: 'L', status: 'present' },
                    { letter: 'L', status: 'absent' },
                    { letter: 'A', status: 'present' },
                    { letter: 'M', status: 'correct' },
                    { letter: 'A', status: 'absent' }
                ]
        },

        {
            name: "Multiple correct and absent occurrences",
            guess: "PPPPS",
            solution: "APPLE",
            expected: [
                    { letter: 'P', status: 'absent' },
                    { letter: 'P', status: 'correct' },
                    { letter: 'P', status: 'correct' },
                    { letter: 'P', status: 'absent' },
                    { letter: 'S', status: 'absent' }
                ]
        },

        {
            name: "Multiple present occurrences",
            guess: "PEAPP",
            solution: "APPLE",
            expected: [
                    { letter: 'P', status: 'present' },
                    { letter: 'E', status: 'present' },
                    { letter: 'A', status: 'present' },
                    { letter: 'P', status: 'present' },
                    { letter: 'P', status: 'absent' }
                ]
        },
    ]

    it.each(testCases)("$name", ({solution, guess, expected}) => {
        expect(evaluateGuess(solution,guess)).toStrictEqual(expected);
    });
});