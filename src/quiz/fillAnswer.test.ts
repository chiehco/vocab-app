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
    ["\u200bword", "word"],
    ["word\u2060", "word"],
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
  it.each(["\u200b", "\u200c", "\u200d", "\u2060", "\u00ad", "\u202e", "\u034f", "\ufe0f", "\u0000", "\u001b", "\u0085", " \u200b\u2060\t"])("does not treat invisible-only input as an attempt: %j", (input) => {
    expect(hasFillAnswerInput(input)).toBe(false);
  });
  it.each(["word", " WORD ", "wrong", "cafe\u0301", "master’s", "0", "go  on", "cafe", "\u200bword", "word\u2060"])("preserves nonblank input for grading: %j", (input) => {
    expect(hasFillAnswerInput(input)).toBe(true);
  });
});
