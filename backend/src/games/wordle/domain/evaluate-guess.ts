import type {LetterEvaluation} from "./types.js";

/**
 * Evaluates a guessed word against a solution using a two-pass
 * evaluation algorithm.
 *
 * Exact matches take priority over misplaced letters. Each occurrence
 * of a letter in the solution can only be matched once.
 * Remaining occurrences are evaluated from left to right.
 *
 * Preconditions:
 * - Both words must be normalized uppercase strings (A–Z).
 * - Both words must have the same valid word length.
 *
 * This function does not perform normalization or input validation.
 *
 * @param solution - The target word to be guessed.
 * @param guess - The word submitted by the player.
 * @returns The evaluation of each letter in the original guess order.
 */



export function evaluateGuess(
    solution: string,
    guess: string
): readonly LetterEvaluation[] {

    //Setup initial Arrays
    const letterFrequency = new Map<string, number>();
    const resultArray: LetterEvaluation[] = [];

    //Track available letter occurrences to prevent duplicate matches.
    for (const letter of solution){
    letterFrequency.set(letter, (letterFrequency.get(letter) ?? 0) + 1 );
    }

    //Default to absent so only matching letters need to be updated.
    for (const letter of guess){
        resultArray.push({
            letter,
            status: "absent" 
        })
    }

    //First pass: Reserve exact matches before evaluating misplaced letters.
    for (let i = 0; i < guess.length; i++){
        const guessLetter = guess[i];
        const solutionLetter = solution[i]

        if(guessLetter === undefined || solutionLetter === undefined) continue;

        if(guessLetter === solutionLetter){
            resultArray[i] = {
                letter: guessLetter,
                status: "correct"
            }

            letterFrequency.set(guessLetter, (letterFrequency.get(guessLetter) ?? 0) - 1 );
        }
    }

    //Second pass: Match misplaced letters using the remaining occurrences.
    for(let i = 0; i<guess.length; i++){
        if (resultArray[i]?.status === "correct") continue;

        const guessLetter = guess[i];

        if(guessLetter === undefined) continue;

        const remaining = letterFrequency.get(guessLetter) ?? 0;

        if(remaining > 0){
            resultArray[i] = {
                letter: guessLetter,
                status: "present"
            }

            letterFrequency.set(guessLetter, remaining - 1 )
        }
    }

    return resultArray;
    
}


