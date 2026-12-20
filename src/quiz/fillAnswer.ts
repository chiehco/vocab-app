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

// Formatting hints are advisory. Only isExactFillAnswer decides correctness.
export function inputHint(input: string): string | null {
  if (/[Ａ-Ｚａ-ｚ]/u.test(input)) return "有全形英文字母，請切換到半形英文。";
  if (/[\p{Default_Ignorable_Code_Point}\p{Cc}]/u.test(input)) return "含看不見的字元，請重新輸入。";
  if (/\s{2,}|[^\S ]/u.test(input.trim())) return "請檢查單字之間的空格。";
  return null;
}

export function explainSpelling(input: string, answer: string) {
  const hint = inputHint(input);
  if (hint) return hint;
  const typed = Array.from(normalizeFillAnswer(input));
  const target = Array.from(normalizeFillAnswer(answer));
  let i = 0;
  while (i < typed.length && typed[i] === target[i]) i++;
  if (i === typed.length && target.length > i) return `字尾少了「${target.slice(i).join("")}」。`;
  if (i === target.length && typed.length > i) return `字尾多了「${typed.slice(i).join("")}」。`;
  return `第 ${i + 1} 個字元開始不同，請對照拼字與句中的用法。`;
}

// Word cards may print a compact label such as parent(s) or bicycle/bike.
// Only use published variants for standalone recall. A sentence has one answer.
export function recallAnswers(label: string, variants?: string[]) {
  const forms = variants?.filter(hasFillAnswerInput);
  return forms?.length ? forms : [label];
}
