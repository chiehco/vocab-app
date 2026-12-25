import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { WordRecord } from "../db/types";
import { conflictingLabels, optionKey, pickDistractors, secondaryConflictingLabels } from "./distractors";

const hasCyclone = existsSync("docs/issue60/w1/lv4-u23-cyclone-stocking.json");
const hasU12 = existsSync("docs/issue60/w1/lv4-u12-related-cards.json");

for (const file of ["words", "sa-pack"]) {
  describe(`choice labels in ${file}`, () => {
    const data = JSON.parse(readFileSync(`public/data/v1/${file}.json`, "utf8"));
    const rows: WordRecord[] = file === "words" ? data : data.words;
    const byId = new Map(rows.map(row => [row.wordId, row]));

    it("excludes the LV3 readings in both directions, including preferred options", () => {
      const groups = [
        [["W000683", "pull"], ["W002924", "tow"]],
        [["W005951", "underneath"], ["W000085", "below"]],
        [["W000828", "stop"], ["W003479", "halt"]],
        [["W002296", "entry"], ["W001314", "entrance"]],
        [["W002530", "meanwhile"], ["W004537", "meantime"]],
        [["W002409", "holy"], ["W003317", "divine"], ["W004755", "sacred"]],
        [["W002670", "precious"], ["W001955", "valuable"]],
        [["W002543", "miracle"], ["W001992", "wonder"]],
        [["W002416", "horrible"], ["W000867", "terrible"], ["W002057", "awful"]],
        [["W000448", "jump"], ["W002486", "leap"]],
        [["W000115", "brave"], ["W003234", "courageous"]],
        [["W003955", "timid"], ["W005210", "cowardly"]],
        [["W002380", "hallway"], ["W004242", "corridor"]],
        [["W002081", "besides"], ["W003439", "furthermore"], ["W003658", "moreover"]],
        [["W002226", "decorate"], ["W003260", "decoration"]],
        [["W002727", "request"], ["W006025", "require"]],
        [["W002448", "investigate"], ["W003570", "investigation"]],
        [["W002069", "barely"], ["W001427", "hardly"], ["W003878", "scarcely"]],
        [["W002956", "vanish"], ["W001260", "disappear"]],
        [["W002971", "vivid"], ["W002501", "lively"]],
        [["W005784", "roam"], ["W005881", "stroll"]],
        [["W006048", "amazement"], ["W006072", "astonishment"]],
        [["W002439", "inn"], ["W000413", "hotel"]],
        [["W002432", "indoor"], ["W002433", "indoors"]],
        [["W002451", "jail"], ["W001674", "prison"]],
        [["W002513", "luggage"], ["W002063", "baggage"]],
        [["W002574", "necktie"], ["W000892", "tie"]],
        [["W002658", "pollute"], ["W002659", "pollution"]],
        [["W002379", "hairdresser"], ["W001072", "barber"]],
      ];
      let comparisons = 0;
      for (const group of groups) {
        const cards = group.map(([id, spelling]) => {
          const card = byId.get(id)!;
          expect(card.word).toBe(spelling);
          return card;
        });
        for (const target of cards) {
          const peers = cards.filter(card => card !== target);
          expect(pickDistractors(target, peers)).toEqual([]);
          expect(pickDistractors(target, [], 3, peers)).toEqual([]);
          comparisons += peers.length;
        }
      }
      expect(comparisons).toBe(74);
    });

    it("excludes overlapping U05 choices using the actual cross-level labels", () => {
      const group = [
        ["W001901", "therefore"], ["W001907", "thus"], ["W004436", "hence"],
        ["W004907", "thereby"], ["W005021", "accordingly"],
      ];
      if (hasU12 || byId.has("W006196")) group.push(["W006196", "consequently"]);
      for (const [id, word] of group) {
        const target = byId.get(id)!;
        expect(target.word).toBe(word);
        expect(target.meaningZh).toContain("因此");
        const peers = group.filter(([key]) => key !== id).map(([key]) => byId.get(key)!);
        expect(pickDistractors(target, peers)).toEqual([]);
      }
      const naughty = byId.get("W001569")!;
      expect(naughty.word).toBe("naughty");
      expect(conflictingLabels.get(optionKey(naughty.meaningZh!))).toBe(optionKey("不適當的"));
      if (hasU12 || byId.has("W006198")) {
        const inadequate = byId.get("W006198")!;
        expect(inadequate.word).toBe("inadequate");
        expect(pickDistractors(naughty, [inadequate])).toEqual([]);
        expect(pickDistractors(inadequate, [naughty])).toEqual([]);
      }
    });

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
      const required = new Set([
        ...conflictingLabels.keys(), ...conflictingLabels.values(),
        ...secondaryConflictingLabels.keys(), ...secondaryConflictingLabels.values(),
      ]);
      const missing = [...required].filter(label => !labels.has(label));

      // The starter omits these full-dictionary cards. If any of their IDs is
      // included later, its exact label is required in that pack too.
      const optionalStarterRows = [
        ["W004504", "juvenile", "少年；少年讀物；少年的；不成熟的"],
        ["W001355", "figure", "數字；價格；圖形；形狀"],
        ["W000351", "glasses", "眼鏡；雙筒望遠鏡；玻璃（glass的複數形式）；格拉斯"],
      ];
      const expectedMissing: string[] = [];
      for (const [id, word, meaning] of optionalStarterRows) {
        const row = byId.get(id);
        if (file === "sa-pack" && !row) {
          expectedMissing.push(optionKey(meaning));
        } else {
          expect(row?.word).toBe(word);
          expect(optionKey(row?.meaningZh ?? "")).toBe(optionKey(meaning));
        }
      }
      expect(missing.sort()).toEqual(expectedMissing.sort());
    });
  });
}
