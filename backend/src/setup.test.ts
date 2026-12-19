import { describe, expect, it } from "vitest";

describe("Backend test setup", () => {
    it("runs TypeScript tests", () => {
        const word: string = "APPLE";

        expect(word).toHaveLength(5);
    });
});
