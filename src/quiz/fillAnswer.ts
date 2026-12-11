// Preserve exact target spelling; accept only equivalent Unicode and typographic apostrophes.
const normalizeFillAnswer = (value: string): string =>
  value.trim().toLowerCase().replace(/[’‘]/g, "'").normalize("NFC");

export function isExactFillAnswer(input: string, answer: string | null | undefined): boolean {
  const expected = normalizeFillAnswer(answer ?? "");
  return expected !== "" && normalizeFillAnswer(input) === expected;
}

// Empty submissions are not answer attempts, even when triggered by Enter.
export function hasFillAnswerInput(input: string): boolean {
  return input.trim().length > 0;
}
