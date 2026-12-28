export type GameStatus = "running" | "won" | "lost";
export type LetterStatus = "correct" | "present" | "absent";

export type LetterEvaluation = {
    readonly letter: string;
    readonly status: LetterStatus
};

export type Guess = {
    readonly word: string;
    readonly evaluations: readonly LetterEvaluation[]
};

export type GameSnapshot = {
    readonly id: string;
    readonly solution: string;
    readonly guesses: readonly string[];
}
