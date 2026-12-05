// Preserve exact target spelling; accept only equivalent Unicode and typographic apostrophes.
const normalizeFillAnswer = (value: string): string =>
  value.trim().toLowerCase().replace(/[’‘]/g, "'").normalize("NFC");

export function isExactFillAnswer(input: string, answer: string | null | undefined): boolean {
  const expected = normalizeFillAnswer(answer ?? "");
  return expected !== "" && normalizeFillAnswer(input) === expected;
}
