import { describe, expect, it } from "vitest";
import { hasFillAnswerInput, isExactFillAnswer } from "./fillAnswer";

describe("isExactFillAnswer", () => {
  it.each([
    ["master’s", "master's"],
    ["MASTER‘S", "master's"],
    ["o’clock", "o'clock"],
    ["cafe\u0301", "café"],
    [" CAFÉ ", "café"],
    [" Word ", "word"],
    ["master's", "master’s"],
  ])("accepts equivalent spelling %s for %s", (input, answer) => {
    expect(isExactFillAnswer(input, answer)).toBe(true);
  });

  it.each([
    ["cafe", "café"],
    ["master", "master's"],
    ["masters", "master's"],
    ["master`s", "master's"],
    ["ﬁll", "fill"],
    ["ｆｉｌｌ", "fill"],
    ["go  on", "go on"],
    ["", ""],
    [" ", " "],
    ["", undefined],
    ["", null],
  ])("rejects non-equivalent or missing answers %s / %s", (input, answer) => {
    expect(isExactFillAnswer(input, answer)).toBe(false);
  });
});

describe("hasFillAnswerInput", () => {
  it.each(["", " ", "\t", "\n", "\r\n", "\u00a0", "\u3000", " \t\n\u3000"])("does not treat blank input as an attempt: %j", (input) => {
    expect(hasFillAnswerInput(input)).toBe(false);
  });
  it.each(["word", " WORD ", "wrong", "cafe\u0301", "master’s", "0", "go  on", "cafe"])("preserves nonblank input for grading: %j", (input) => {
    expect(hasFillAnswerInput(input)).toBe(true);
  });
});
