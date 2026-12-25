import { WORD_LENGTH, ASCII_LETTER_PATTERN } from "./constants.js";
import { InvalidWordError } from "./errors.js";

/**
 * Normalizes a word to its canonical uppercase representation
 * and validates its format.
 *
 * Leading and trailing whitespace is removed. The trimmed word
 * must contain exactly WORD_LENGTH ASCII letters (A-Z or a-z).
 *
 * Character validation occurs before uppercase conversion to
 * prevent non-ASCII characters from becoming valid through
 * Unicode case mapping.
 *
 * This function does not validate dictionary membership.
 *
 * @param word - The word to normalize and validate.
 * @returns The validated word in uppercase.
 * @throws {InvalidWordError} If the word has an invalid length
 * or contains non-ASCII letters.
 */

export function normalizeAndValidateWord(word: string): string {
    const trimmedWord = word.trim();

    if (trimmedWord.length !== WORD_LENGTH ) {
        throw new InvalidWordError(
            `Word must contain exactly ${WORD_LENGTH} letters.`
        );
    }
    
    if (!ASCII_LETTER_PATTERN.test(trimmedWord)) {
        throw new InvalidWordError(
            `Word must contain only ASCII letters.`
        );
    }

    return trimmedWord.toUpperCase()
}