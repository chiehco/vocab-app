import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { WordRecord } from "../db/types";
import { conflictingLabels, optionKey, pickDistractors } from "./distractors";

const hasCyclone = existsSync("docs/issue60/w1/lv4-u23-cyclone-stocking.json");
const hasU12 = existsSync("docs/issue60/w1/lv4-u12-related-cards.json");

for (const file of ["words", "sa-pack"]) {
  describe(`choice labels in ${file}`, () => {
    const data = JSON.parse(readFileSync(`public/data/v1/${file}.json`, "utf8"));
    const rows: WordRecord[] = file === "words" ? data : data.words;
    const byId = new Map(rows.map(row => [row.wordId, row]));

    it("keeps the wind terms tied to their real dictionary entries", () => {
      const tornado = byId.get("W005931")!;
      expect(tornado.word).toBe("tornado");
      expect(conflictingLabels.get(optionKey(tornado.meaningZh!))).toBe(optionKey("旋風；氣旋"));
      if (!hasCyclone && !hasU12 && !byId.has("W006578")) return;

      const cyclone = byId.get("W006578")!;
      expect(cyclone.word).toBe("cyclone");
      expect(optionKey(cyclone.meaningZh!)).toBe(optionKey("旋風；氣旋"));
      expect(pickDistractors(tornado, [cyclone])).toEqual([]);
      expect(pickDistractors(cyclone, [tornado])).toEqual([]);
    });

    // The W2 branch precedes W1's related cards. Once U12 is present, even
    // a removed or renamed dictionary label must fail this integration check.
    it.runIf(hasU12 || byId.has("W006390"))("resolves every full conflict label against the dictionary", () => {
      const labels = new Set(rows.map(row => optionKey(row.meaningZh ?? "")));
      const required = new Set([...conflictingLabels.keys(), ...conflictingLabels.values()]);
      const missing = [...required].filter(label => !labels.has(label));

      // LV5 juvenile is only shipped in the full dictionary.
      if (file === "sa-pack" && !byId.has("W004504")) {
        expect(missing).toEqual([optionKey("少年；少年讀物；少年的；不成熟的")]);
      } else {
        expect(missing).toEqual([]);
      }
    });
  });
}
