import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { contentDb } from "./contentDb";
import { progressDb } from "./progressDb";
import { ensureContentAvailable, refreshInstalledContent, seedContentIfNeeded, updateDictionaryContent } from "./seed";
import { correctExample } from './exampleCorrections';
import { gradeFlashcard } from "../checkin/recordActivity";
import { getCardState, getKnownWords } from "./progressIdentity";
import { exportProgress } from "../backup/backup";
import type { WordRecord } from "./types";
import type { ExampleRecord } from './types';

function bundle(hash: string, caption: string): Record<string, unknown> {
  return {
    "meta.json": { schemaVersion: 2, generatedAt: "2026-08-30", wordsHash: "same-words",
      contentHash: hash, counts: { words: 1, senses: 0, examples: 0, relations: 0,
        morphemes: 0, notes: 0, examPriority: 0, media: 1 } },
    "words.json": [{ wordId: "test-apple", word: "apple", level: "LV1", pos: "n.", posAll: ["n."],
      meaningZh: "蘋果", meaningEn: null, usagePattern: null, syllables: null, stressPattern: null,
      phoneticUs: null, familyKey: null, isCore: true, sourceNote: null, status: "approved" } satisfies WordRecord],
    "senses.json": [], "examples.json": [], "relations.json": [],
    "morphemes.json": [], "notes.json": [], "exam_priority.json": [],
    "media.json": [{ assetId: "test-image", targetType: "word", targetWord: "apple", targetHint: "蘋果",
      mediaType: "image", imageType: "scene", promptEn: null, captionZh: caption, status: "approved", licenseNote: null }],
  };
}
function renamedBundle(hash: string, name: string) {
  const data = bundle(hash, "說明");
  const record: WordRecord = { wordId: "W000264", word: name, level: "LV1", pos: "v.", posAll: ["v."],
    meaningZh: "享受", meaningEn: null, usagePattern: null, syllables: null, stressPattern: null,
    phoneticUs: null, familyKey: null, isCore: true, sourceNote: null, status: "approved" };
  data["words.json"] = [record];
  return data;
}
function bootstrapPack(data: Record<string, unknown>) {
  return {
    meta: data["meta.json"],
    words: data["words.json"],
    senses: data["senses.json"],
    examples: data["examples.json"],
    relations: data["relations.json"],
    morphemes: data["morphemes.json"],
    notes: data["notes.json"],
    examPriorities: data["exam_priority.json"],
    media: data["media.json"],
  };
}
function serve(data: Record<string, unknown>, unavailable?: string) {
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    const name = path.split("?")[0].split("/").pop()!;
    return new Response(JSON.stringify(data[name]), { status: name === unavailable ? 503 : 200 });
  }));
}
beforeEach(async () => {
  await Promise.all([...contentDb.tables, ...progressDb.tables].map((table) => table.clear()));
});
afterEach(() => {vi.unstubAllGlobals();vi.restoreAllMocks();});

it("相同字表、相同圖片筆數但說明更新時重匯內容，完整保留獨立進度", async () => {
  serve(bundle("old", "舊說明"));
  await seedContentIfNeeded();
  await gradeFlashcard("apple", 2, "session", true);
  await progressDb.settings.put({ key: "dailyNewWordCap", value: 7 });
  const before = await Promise.all(progressDb.tables.map((table) => table.toArray()));
  serve(bundle("new", "新說明"));
  await seedContentIfNeeded();
  expect((await contentDb.media.get("test-image"))?.captionZh).toBe("新說明");
  expect(await contentDb.words.count()).toBe(1);
  expect(await Promise.all(progressDb.tables.map((table) => table.toArray()))).toEqual(before);
});

it("已宣告的圖片表下載失敗時，保留上一版內容與 meta，允許重試", async () => {
  serve(bundle("old", "原說明"));
  await seedContentIfNeeded();
  // Keep this case on the error path for an incomplete local dictionary.
  await contentDb.words.clear();
  serve(bundle("new", "新說明"), "media.json");
  await expect(seedContentIfNeeded()).rejects.toThrow("503");
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("old");
  expect((await contentDb.media.get("test-image"))?.captionZh).toBe("原說明");
  serve(bundle("new", "新說明"));
  await seedContentIfNeeded();
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("new");
});

it("資料筆數不符時不安裝不完整版本", async () => {
  const data = bundle("new", "新說明");
  data["media.json"] = [];
  serve(data);
  await expect(seedContentIfNeeded()).rejects.toThrow("資料筆數不符：media");
  expect(await contentDb.meta.count()).toBe(0);
});

it("已有完整本機內容時，meta 下載失敗仍可離線啟動", async () => {
  serve(renamedBundle("installed", "enjoy"));
  await seedContentIfNeeded();
  serve(renamedBundle("new", "enjoy"), "meta.json");

  await expect(seedContentIfNeeded()).resolves.toBeUndefined();
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("installed");
  expect((await contentDb.words.get("W000264"))?.word).toBe("enjoy");
});

it("已有完整本機內容時，完整資料下載失敗沿用舊版且下次仍會重試", async () => {
  serve(renamedBundle("installed", "enjoy(ment)"));
  await seedContentIfNeeded();
  serve(renamedBundle("new", "enjoy"), "examples.json");

  await expect(seedContentIfNeeded()).resolves.toBeUndefined();
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("installed");
  expect((await contentDb.words.get("W000264"))?.word).toBe("enjoy(ment)");

  serve(renamedBundle("new", "enjoy"));
  await seedContentIfNeeded();
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("new");
  expect((await contentDb.words.get("W000264"))?.word).toBe("enjoy");
});

it("首次啟動沒有完整本機內容時，meta 下載失敗仍回報錯誤", async () => {
  serve(renamedBundle("new", "enjoy"), "meta.json");
  await expect(seedContentIfNeeded()).rejects.toThrow("503");
});

it("空的啟動包改用完整詞典，兩者都空時不寫入版本", async () => {
  const empty = renamedBundle("sa:empty", "enjoy");
  empty["words.json"] = [];
  (empty["meta.json"] as { counts: Record<string, number> }).counts.words = 0;
  const starter = bootstrapPack(empty);
  serve({ ...empty, "sa-pack.json": starter });
  await expect(ensureContentAvailable()).rejects.toThrow("資料筆數不符：words");
  expect(await contentDb.meta.count()).toBe(0);
  expect(await contentDb.media.count()).toBe(0);

  serve({ ...renamedBundle("full", "enjoy"), "sa-pack.json": starter });
  await ensureContentAvailable();
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("full");
  expect(await contentDb.words.count()).toBe(1);
});

it("空庫優先用單檔 S+A 啟動包，不等待八份完整資料", async () => {
  const data = renamedBundle("sa:bundle", "enjoy");
  data["sa-pack.json"] = bootstrapPack(data);
  serve(data, "meta.json");

  const onInstall = vi.fn();
  await ensureContentAvailable(undefined, onInstall);
  expect(onInstall).toHaveBeenCalledTimes(1);
  await ensureContentAvailable(undefined, onInstall);
  expect(onInstall).toHaveBeenCalledTimes(1);

  expect((await contentDb.meta.get("current"))?.contentHash).toBe("sa:bundle");
  expect((await contentDb.words.get("W000264"))?.word).toBe("enjoy");
  expect(vi.mocked(fetch).mock.calls).toHaveLength(1);
  expect(String(vi.mocked(fetch).mock.calls[0][0])).toContain("sa-pack.json");
});

it("已有可用內容時不靠網路也能通過啟動檢查", async () => {
  const data = renamedBundle("installed", "enjoy");
  serve(data);
  await seedContentIfNeeded();
  vi.mocked(fetch).mockClear();

  await ensureContentAvailable();

  expect(fetch).not.toHaveBeenCalled();
});

it("S+A 安裝只背景更新輕量包，不強迫下載完整字庫", async () => {
  const oldData = renamedBundle("sa:old", "enjoy(ment)");
  oldData["sa-pack.json"] = bootstrapPack(oldData);
  serve(oldData);
  await ensureContentAvailable();

  const newData = renamedBundle("sa:new", "enjoy");
  newData["sa-pack.json"] = bootstrapPack(newData);
  serve(newData, "words.json");
  vi.mocked(fetch).mockClear();
  await refreshInstalledContent();

  expect((await contentDb.meta.get("current"))?.contentHash).toBe("sa:new");
  expect((await contentDb.words.get("W000264"))?.word).toBe("enjoy");
  expect(vi.mocked(fetch).mock.calls).toHaveLength(1);
  expect(String(vi.mocked(fetch).mock.calls[0][0])).toContain("sa-pack.json");
});

it("改名內容更新失敗仍可使用舊卡，重試與重載後沿用原進度且不寫進度庫", async () => {
  serve(renamedBundle("legacy", "enjoy(ment)"));
  await seedContentIfNeeded();
  await gradeFlashcard("enjoy(ment)", 2, "old-session", true);
  const before = (await exportProgress()).data;
  serve(renamedBundle("renamed", "enjoy"), "media.json");
  await expect(seedContentIfNeeded()).resolves.toBeUndefined();
  expect(await getKnownWords()).toEqual(["enjoy(ment)"]);
  expect(await getCardState("enjoy")).toBeUndefined();
  serve(renamedBundle("renamed", "enjoy"));
  await seedContentIfNeeded();
  await seedContentIfNeeded();
  expect(await getKnownWords()).toEqual(["enjoy"]);
  expect(await getCardState("enjoy")).toEqual(before.cardStates[0]);
  expect((await exportProgress()).data).toEqual(before);
});

it('atomically replaces changed rows, deletes removed rows and optional fields, and leaves identical rows unwritten',async()=>{
  const oldData=renamedBundle('delta-old','enjoy');
  const base=(oldData['words.json'] as WordRecord[])[0];
  const changed:WordRecord={...base,wordId:'Wchanged',word:'test',verbForms:{base:'test',past:'tested',pastParticiple:'tested',sourceRef:'test source',status:'approved'}};
  oldData['words.json']=[base,{...base,wordId:'Wremoved',word:'removed'},changed];
  const legacy:ExampleRecord={exampleId:'EX2a49d40d',word:'passage',sensePos:'n.',meaningHint:null,exampleType:'daily',sentenceEn:'A legacy passage.',sentenceZh:'舊內容',blankSentence:'A legacy _____.',answer:'passage',difficulty:'LV1',status:'draft'};
  oldData['examples.json']=[legacy];
  Object.assign((oldData['meta.json'] as {counts:Record<string,number>}).counts,{words:3,examples:1});
  serve(oldData);await seedContentIfNeeded();
  await progressDb.settings.put({key:'fontScale',value:1.15});const progress=await Promise.all(progressDb.tables.map(t=>t.toArray()));
  const put=vi.spyOn(contentDb.words,'bulkPut'),remove=vi.spyOn(contentDb.words,'bulkDelete');
  const next=structuredClone(oldData);(next['meta.json'] as {contentHash:string}).contentHash='delta-new';
  const revised:WordRecord={...changed,meaningZh:'已修正'};delete revised.verbForms;
  next['words.json']=[base,revised,{...base,wordId:'Wadded',word:'added'}];
  const corrected=correctExample(legacy)!;next['examples.json']=[corrected];
  serve(next);await seedContentIfNeeded();
  expect(put).toHaveBeenCalledTimes(1);expect(put.mock.calls[0][0]).toEqual([revised,{...base,wordId:'Wadded',word:'added'}]);
  expect(remove).toHaveBeenCalledWith(['Wremoved']);
  expect(await contentDb.words.get('Wremoved')).toBeUndefined();expect(await contentDb.words.get('Wchanged')).toEqual(revised);
  expect(await contentDb.words.get('Wchanged')).not.toHaveProperty('verbForms');
  expect(await contentDb.examples.toCollection().raw().toArray()).toEqual([corrected]);
  expect((await contentDb.meta.get('current'))?.contentHash).toBe('delta-new');
  expect(await Promise.all(progressDb.tables.map(t=>t.toArray()))).toEqual(progress);
  put.mockRestore();remove.mockRestore();
});

it('rolls back every delta and metadata when any content table rejects a row',async()=>{
  const oldData=renamedBundle('rollback-old','enjoy');serve(oldData);await seedContentIfNeeded();
  const before=await Promise.all(contentDb.tables.map(t=>t.toCollection().raw().toArray()));
  const bad=renamedBundle('rollback-new','renamed');
  bad['media.json']=[{status:'approved',captionZh:'Missing primary key'}];
  serve(bad);await expect(updateDictionaryContent()).rejects.toThrow();
  expect(await Promise.all(contentDb.tables.map(t=>t.toCollection().raw().toArray()))).toEqual(before);
});

it.each(['changed then original','original then changed'] as const)('retains last-write-wins for repeated incoming keys: %s',async(order)=>{
  const oldData=renamedBundle('duplicate-old','enjoy');serve(oldData);await seedContentIfNeeded();
  const original=(oldData['words.json'] as WordRecord[])[0],changed={...original,meaningZh:'A changed value'};
  const next=structuredClone(oldData);(next['meta.json'] as {contentHash:string}).contentHash='duplicate-new';
  next['words.json']=order==='changed then original'?[changed,original]:[original,changed];
  (next['meta.json'] as {counts:Record<string,number>}).counts.words=2;
  const put=vi.spyOn(contentDb.words,'bulkPut');serve(next);await seedContentIfNeeded();
  const expected=order==='changed then original'?original:changed;
  expect(await contentDb.words.get(original.wordId)).toEqual(expected);
  if(order==='changed then original')expect(put).not.toHaveBeenCalled();else expect(put).toHaveBeenCalledWith([changed]);
  expect((await contentDb.meta.get('current'))?.contentHash).toBe('duplicate-new');
});

it("does not install a stale pack or fall back after a timed-out startup is retried", async () => {
  const controller = new AbortController();
  let release!: (response: Response) => void;
  const stalled = new Promise<Response>(resolve => { release = resolve; });
  const fetchMock = vi.fn(async (_url: string, _options?: RequestInit) => stalled);
  vi.stubGlobal("fetch", fetchMock);
  const old = ensureContentAvailable(controller.signal);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal);
  controller.abort();
  const current = bundle("retry", "新內容");
  serve({ "sa-pack.json": bootstrapPack(current) });
  await ensureContentAvailable();
  release(new Response(JSON.stringify(bootstrapPack(bundle("stale", "過期內容")))));
  await expect(old).rejects.toMatchObject({ name: "AbortError" });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect((await contentDb.meta.get("current"))?.contentHash).toBe("retry");
  expect((await contentDb.media.get("test-image"))?.captionZh).toBe("新內容");
});
