// @vitest-environment happy-dom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { contentDb } from "../../db/contentDb";
import { ALL_LEVELS, progressDb, setSetting } from "../../db/progressDb";
import type { WordRecord } from "../../db/types";
import { buildPlacementQuiz } from "../../quiz/placement";
import { createComponentHarness } from "../../test/componentHarness";
import PlacementScreen from "./PlacementScreen";
import QuizScreen from "./QuizScreen";

function word(id: string, level = "LV1"): WordRecord {
  return {
    wordId: id, word: id, level, meaningZh: "義" + id, pos: "n.", posAll: ["n."],
    meaningEn: null, usagePattern: null, syllables: null, stressPattern: null,
    phoneticUs: null, familyKey: null, isCore: false, sourceNote: null, status: "draft",
  };
}

const full = ALL_LEVELS.flatMap(level =>
  [1, 2, 3, 4].map(i => word(level + "-" + i, level)));
let view: ReturnType<typeof createComponentHarness>;
beforeEach(async () => {
  await progressDb.delete(); await progressDb.open();
  await contentDb.delete(); await contentDb.open();
  await setSetting("autoPronounce", false);
  view = createComponentHarness();
});
afterEach(async () => {
  vi.restoreAllMocks();
  await view.unmount();
  await progressDb.delete(); await contentDb.delete();
});

async function startGroup(words: WordRecord[], mode: string, targetCount = 1) {
  await contentDb.words.bulkPut(words);
  await progressDb.customGroups.put({
    id: "test", name: "test", itemIds: [], wordIds: words.slice(0, targetCount).map(w => w.wordId),
    templateId: null, templateRevision: null, updatedAt: 1,
  });
  await view.render(<MemoryRouter initialEntries={["/quiz?group=test"]}><QuizScreen /></MemoryRouter>);
  const button = () => [...view.container.querySelectorAll("button")].find(b => b.textContent?.includes(mode));
  await view.waitFor(() => expect(button()?.disabled).toBe(false));
  await view.click(button());
}

it("keeps the picker open when the target is the only distinct option", async () => {
  await startGroup(full.slice(0, 4).map(w => ({ ...w, meaningZh: "相同" })), "見名辨義");
  expect(view.container.querySelector(".trial-options")).toBeNull();
  expect(view.container.querySelector('[role="alert"]')?.textContent).toContain("選項");
  expect(await progressDb.reviewLogs.count()).toBe(0);
});

it("rejects a visually empty target even with enough distractors", async () => {
  await startGroup([{ ...full[0], meaningZh: "\u200b" }, ...full.slice(1, 5)], "循義喚名");
  expect(view.container.querySelector(".trial-options")).toBeNull();
  expect(view.container.querySelector('[role="alert"]')).not.toBeNull();
});

it("still offers four choices for a single-word group using the wider pool", async () => {
  await startGroup(full.slice(0, 4), "見名辨義");
  expect(view.container.querySelectorAll(".trial-options button")).toHaveLength(4);
});

it("keeps only the playable question when a group also contains a blank target", async () => {
  await startGroup([{ ...full[0], meaningZh: null }, ...full.slice(1, 5)], "見名辨義", 2);
  expect(view.container.querySelector(".word-prompt")?.textContent).toContain(full[1].word);
  expect(view.container.querySelectorAll(".trial-options button")).toHaveLength(4);
});

it("declines a placement test with one short level instead of grading a partial set", async () => {
  await contentDb.words.bulkPut(full.slice(0, -1));
  await view.render(<MemoryRouter><PlacementScreen /></MemoryRouter>);
  const start = () => view.container.querySelector<HTMLButtonElement>(".placement-start");
  await view.waitFor(() => expect(start()?.disabled).toBe(false));
  await view.click(start());
  expect(view.container.querySelector(".placement-options")).toBeNull();
  expect(view.container.querySelector('[role="alert"]')?.textContent).toContain("24");
  expect(start()?.disabled).toBe(false);
});

it("requires three distractors even when every level has four targets", () => {
  expect(buildPlacementQuiz(full.map(w => ({ ...w, meaningZh: "相同" })))).toEqual([]);
  expect(buildPlacementQuiz([])).toEqual([]);
  expect(buildPlacementQuiz([...full.slice(0, -1), full[full.length - 2]])).toEqual([]);
  expect(buildPlacementQuiz(full, 1)).toHaveLength(6);
});

it("uses an alternate target from the same level and preserves all six quotas", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.999999);
  const unusable = { ...word("overlap"), wordVariants: full.map(w => w.word) };
  const questions = buildPlacementQuiz([unusable, ...full]);
  expect(questions.map(q => q.target.level)).toEqual(full.map(w => w.level));
  expect(questions.some(q => q.target === unusable)).toBe(false);
  for (const { target, options } of questions) {
    expect(options).toContain(target);
    expect(new Set(options.map(w => w.wordId)).size).toBe(4);
  }
});
