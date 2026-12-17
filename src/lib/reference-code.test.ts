import { describe, expect, it } from "vitest";
import { generateReferenceCode, REFERENCE_CODE_ALPHABET } from "./reference-code";

describe("generateReferenceCode", () => {
  it("returns an eight-character code", () => {
    expect(generateReferenceCode()).toHaveLength(8);
  });

  it("uses only characters from the permitted alphabet", () => {
    const alphabet = new Set(REFERENCE_CODE_ALPHABET);
    for (let index = 0; index < 100; index += 1) {
      expect([...generateReferenceCode()].every((character) => alphabet.has(character))).toBe(true);
    }
  });
});
