// Preserve exact target spelling; accept only equivalent Unicode and typographic apostrophes.
const normalizeFillAnswer = (value: string): string =>
  value.trim().toLowerCase().replace(/[’‘]/g, "'").normalize("NFC");

export function isExactFillAnswer(input: string, answer: string | null | undefined): boolean {
  const expected = normalizeFillAnswer(answer ?? "");
  return expected !== "" && normalizeFillAnswer(input) === expected;
}

// Blank or invisible-only submissions are not answer attempts, even on Enter.
export function hasFillAnswerInput(input: string): boolean {
  return input.replace(/[\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, '').length > 0;
}
