import { randomInt } from "node:crypto";

export const REFERENCE_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const REFERENCE_CODE_LENGTH = 8;

export function generateReferenceCode() {
  return Array.from({ length: REFERENCE_CODE_LENGTH }, () => REFERENCE_CODE_ALPHABET[randomInt(REFERENCE_CODE_ALPHABET.length)]).join("");
}
