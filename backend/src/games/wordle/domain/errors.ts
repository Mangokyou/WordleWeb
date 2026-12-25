export class GameAlreadyFinishedError extends Error {
    constructor () {
        super("The game is already finished.");

        this.name = "GameAlreadyFinishedError"
    }
}


export class InvalidWordError extends Error {
    constructor (message: string) {
        super(message);

        this.name = "InvalidWordError"
    }
}