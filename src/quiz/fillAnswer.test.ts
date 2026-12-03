import { describe, expect, it } from "vitest";
import { isExactFillAnswer } from "./fillAnswer";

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
