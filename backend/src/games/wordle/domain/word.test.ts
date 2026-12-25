import {describe, expect, it } from "vitest";
import { normalizeAndValidateWord } from "./word.js";
import { InvalidWordError } from "./errors.js";


type ValidWordTestCase = {
    name: string;
    guess: string;
    expected: string;
};

type InvalidWordTestCase = {
    name: string;
    guess: string;
};

describe("Valid word guesses", () => {
    const testCases: readonly ValidWordTestCase[] = [
        {
            name: "All letters uppercase",
            guess: "APPLE",
            expected: "APPLE"
        },

        {
            name: "All letters lowercase",
            guess: "apple",
            expected: "APPLE"
        },

        {
            name: "First letter uppercase",
            guess: "Apple",
            expected: "APPLE"
        },

        {
            name: "Mixed Cases",
            guess: "APpLe",
            expected: "APPLE"
        },

        {
            name: "whitespaces",
            guess: "  apple  ",
            expected: "APPLE"
        },

        {
            name: "newline and tab characters",
            guess: "\napple\t",
            expected: "APPLE"
        },

        {
            name: "Correct format",
            guess: "XXXXX",
            expected: "XXXXX"
        }
    ]

    it.each(testCases)("$name", ({guess,expected}) => {
        expect(normalizeAndValidateWord(guess)).toBe(expected)
    })
})


describe("invalid word guesses", () => {
    const testCases: readonly InvalidWordTestCase[] = [
        {
            name: "Empty string",
            guess: ""
        },

        {
            name: "Only Whitespace",
            guess: "  "
        },

        {
            name: "Word too short",
            guess: "ABCD"
        },

        {
            name: "Word too long",
            guess: "ABCDEF"
        },

        {
            name: "Only numbers",
            guess: "12345"
        },

        {
            name: "Letters & Numbers",
            guess: "AP1LE"
        },

        {
            name: "Special Characters",
            guess: "AP!LE"
        },

        {
            name: "Whitespace within word",
            guess: "AP PL"
        },

        {
            name: "Newline character within word",
            guess: "AP\nPL"
        },

        {
            name: "Invalid Unicode",
            guess: "ÄPFEL"
        },

        {
            name: "Unicode Uppercase changes word length",
            guess: "PAßT"
        },

        {
            name: "Non ASCII letter",
            guess: "ıPPLE"
        },


    ]

    it.each(testCases)("$name", ({guess}) => {
        expect(() => normalizeAndValidateWord(guess)).toThrow(InvalidWordError);
    })
})