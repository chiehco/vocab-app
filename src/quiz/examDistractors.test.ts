import { describe, expect, it, vi } from "vitest";
import type { RelationRecord, WordRecord } from "../db/types";
import { pickDistractors } from "./distractors";
import { buildChoiceQuestion, pickExamDistractors } from "./examDistractors";
import unit1 from "../../scripts/sources/LV4Unit1.json";
import unit2 from "../../scripts/sources/LV4Unit2.json";
import unit3 from "../../scripts/sources/LV4Unit3.json";
import unit4 from "../../scripts/sources/LV4Unit4.json";
import unit5 from "../../scripts/sources/LV4Unit5.json";
import unit6 from "../../scripts/sources/LV4Unit6.json";
import unit7 from "../../scripts/sources/LV4Unit7.json";
import unit8 from "../../scripts/sources/LV4Unit8.json";
import unit9 from "../../scripts/sources/LV4Unit9.json";
import unit10 from "../../scripts/sources/LV4Unit10.json";
import unit11 from "../../scripts/sources/LV4Unit11.json";
import unit12 from "../../scripts/sources/LV4Unit12.json";
import unit13 from "../../scripts/sources/LV4Unit13.json";
import unit14 from "../../scripts/sources/LV4Unit14.json";
import unit15 from "../../scripts/sources/LV4Unit15.json";
import unit16 from "../../scripts/sources/LV4Unit16.json";
import unit21 from "../../scripts/sources/LV4Unit21.json";
import unit22 from "../../scripts/sources/LV4Unit22.json";
import unit24 from "../../scripts/sources/LV4Unit24.json";
import unit23 from "../../scripts/sources/LV4Unit23.json";

function word(wordId: string, value: string, level = "LV3"): WordRecord {
  return {
    wordId,
    word: value,
    wordVariants: [value],
    level,
    pos: "n.",
    posAll: ["n."],
    meaningZh: `義-${value}`,
    meaningEn: null,
    usagePattern: null,
    syllables: null,
    stressPattern: null,
    phoneticUs: null,
    familyKey: value,
    isCore: false,
    sourceNote: null,
    status: "draft",
  };
}

function relation(wordValue: string, relatedWord: string): RelationRecord {
  return {
    relationId: `${wordValue}-${relatedWord}`,
    word: wordValue,
    relatedWord,
    relationType: "exam_distractor",
    direction: "one_way",
    note: null,
    strength: 3,
    status: "draft",
  };
}

describe("LV4 adjective choices", () => {
  const adjective = (id: string, value: string, pos: string) => ({
    ...word(id, value, "LV4"), pos, posAll: [pos],
  });
  const others = ["ambitious", "brilliant", "elegant"].map(w => adjective(w, w, "adj."));
  const noun = word("N", "handwriting", "LV4");

  it.each([
    adjective("W006522", "penniless", "a."),
    adjective("W006546", "disgusted", "a."),
    adjective("W006547", "disgusting", "a."),
  ])("matches both adjective labels in either direction for $word", target => {
    // A fallback to the whole level would pick the noun first.
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999999);
    try {
      expect(pickDistractors(target, [noun, ...others])).toEqual(others);
      expect(pickDistractors(others[0], [noun, target], 1)).toEqual([target]);
      expect(target).toMatchObject({ pos: "a.", posAll: ["a."] });
    } finally {
      random.mockRestore();
    }
  });
});

describe("LV4 U23 verb choices", () => {
  const verb = (id: string, value: string, pos = "v.") => ({
    ...word(id, value, "LV4"), pos, posAll: pos.split("/"),
  });
  const avenge = { ...verb("W006576", "avenge", "vt."), meaningZh: "報仇" };
  const revenge = { ...verb("W003860", "revenge", "n./v."), meaningZh: "報仇；復仇；報復" };
  const others = [verb("A", "build"), verb("B", "carry"), verb("C", "write")];
  const noun = word("N", "handwriting", "LV4");

  it("keeps the printed labels distinct from the dictionary labels", () => {
    expect(unit23.headwords.filter(w => w.sourcePage === 248 && ["avenge", "revenge"].includes(w.word))
      .map(w => [w.word, w.sourcePos, w.chapterMeaningsZh])).toEqual([
      ["revenge", "n./vt.", "報復；為……報仇"],
      ["avenge", "vt.", "報仇"],
    ]);
  });

  it.each([avenge, verb("W006185", "submerge", "vi.")])(
    "prefers three verbs for $word before falling back to nouns", target => {
      // Keep the noun first if the picker falls through to the unrestricted tier.
      const random = vi.spyOn(Math, "random").mockReturnValue(0.999999);
      try {
        expect(pickDistractors(target, [noun, ...others])).toEqual(others);
        expect(pickDistractors(others[0], [noun, target], 1)).toEqual([target]);
      } finally {
        random.mockRestore();
      }
    },
  );

  it("preserves both original parts of speech for a mixed noun and verb", () => {
    const toil = verb("W006132", "toil", "n./vi.");
    const adjective = { ...word("D", "ambitious", "LV4"), pos: "adj.", posAll: ["adj."] };
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999999);
    try {
      const choices = [noun, avenge, others[0]];
      expect(pickDistractors(toil, [adjective, ...choices])).toEqual(choices);
      expect(toil.posAll).toEqual(["n.", "vi."]);
    } finally {
      random.mockRestore();
    }
  });

  it.each([[avenge, revenge], [revenge, avenge]])(
    "excludes the other answer in direction %# even when explicitly preferred", (target, peer) => {
      const pool = [peer, ...others];
      for (const relations of [[], [relation(target.word, peer.word)]]) {
        expect(buildChoiceQuestion(target, pool.slice(0, 3), relations)).toBeNull();
        const question = buildChoiceQuestion(target, pool, relations);
        expect(question?.options).toHaveLength(4);
        expect(question?.options).not.toContain(peer);
        expect(question?.options.every(w => w.posAll.includes("v.") || w === target)).toBe(true);
      }
    },
  );

  it("also keeps avenge and revenge apart as alternatives to a third word", () => {
    const target = others[0];
    const pool = [avenge, revenge, ...others.slice(1)];
    const preferred = [avenge, revenge].map(w => relation(target.word, w.word));
    const picked = pickExamDistractors(target, pool, preferred);
    expect(picked).toHaveLength(3);
    expect(picked).toContain(avenge);
    expect(picked).not.toContain(revenge);
  });
});

describe("U13 choices with overlapping senses", () => {
  const terms = {
    destructive: { ...word("W004290", "destructive", "LV5"), meaningZh: "毀滅性的；破壞的；有害的；毀壞的" },
    extravagance: { ...word("W006420", "extravagance", "LV4"), meaningZh: "奢侈；浪費" },
    extravagant: { ...word("W006421", "extravagant", "LV4"), meaningZh: "奢侈的；浪費的" },
    harmful: { ...word("W002388", "harmful", "LV3"), meaningZh: "有害的；傷害的" },
    lavish: { ...word("W005503", "lavish", "LV6"), meaningZh: "大方的；豐富的；浪費的；浪費" },
    luxurious: { ...word("W003613", "luxurious", "LV4"), meaningZh: "豪華的；奢侈的；放縱的" },
    luxury: { ...word("W003614", "luxury", "LV4"), meaningZh: "奢侈；豪華；奢侈的；豪華的" },
    mischievous: { ...word("W005570", "mischievous", "LV6"), meaningZh: "淘氣的；有害的；惡作劇的；胡攪的" },
    noxious: { ...word("W006410", "noxious", "LV4"), meaningZh: "有害的；有毒的" },
    poisonous: { ...word("W003751", "poisonous", "LV4"), meaningZh: "有毒的；惡毒的；討厭的" },
    spend: { ...word("W000818", "spend", "LV1"), meaningZh: "花費；浪費；度過；消耗" },
    toxic: { ...word("W004923", "toxic", "LV5"), meaningZh: "有毒的；中毒的；毒物的" },
    trifle: { ...word("W005939", "trifle", "LV6"), meaningZh: "瑣事；少量；浪費；開玩笑" },
    waste: { ...word("W001966", "waste", "LV3"), meaningZh: "浪費；廢物；損耗；消耗" },
  };
  const groups: WordRecord[][] = [
    [terms.noxious, terms.harmful, terms.destructive, terms.mischievous],
    [terms.noxious, terms.toxic, terms.poisonous],
    [terms.luxury, terms.luxurious, terms.extravagant],
    [terms.extravagant, terms.extravagance, terms.lavish, terms.waste, terms.spend, terms.trifle],
    [terms.luxury, terms.extravagance],
  ];

  it("preserves the distinct U13 readings for harm, luxury and waste", () => {
    const labels = new Set(["noxious", "luxury", "luxurious", "lavish", "extravagance", "extravagant"]);
    const readings = [...unit13.headwords, ...unit13.related].filter(r => labels.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [146, "luxury", "奢侈（不可數）；奢侈品（可數）"],
      [146, "luxurious", "豪華的；奢侈的"],
      [144, "noxious", "有害的；有毒的"],
      [146, "extravagance", "奢侈；浪費"],
      [146, "extravagant", "奢侈的；浪費的"],
      [146, "lavish", "浪費的"],
    ]);
  });

  it("blocks all directly shared labels in both directions, including preferred choices", () => {
    const other = [word("A", "fence"), word("B", "grant"), word("C", "inspect")];
    for (const group of groups) {
      for (const target of group) {
        for (const peer of group) {
          if (target === peer) continue;
          const preferred = [relation(target.word, peer.word)];
          expect(pickDistractors(target, [peer])).toEqual([]);
          expect(buildChoiceQuestion(target, [peer, ...other.slice(0, 2)], preferred)).toBeNull();
          expect(pickExamDistractors(target, [peer, ...other], preferred)).toEqual(expect.arrayContaining(other));
        }
      }
    }
  });

  it("keeps unrelated endpoints and narrower meanings available", () => {
    const values = Object.values(terms);
    for (const left of values) {
      for (const right of values) {
        if (groups.some(group => group.includes(left) && group.includes(right))) continue;
        expect(pickDistractors(left, [right])).toEqual([right]);
      }
    }
    expect(pickDistractors(terms.luxury, [{ ...terms.lavish, meaningZh: "大方的" }])).toHaveLength(1);
    expect(pickDistractors(terms.noxious, [{ ...terms.mischievous, meaningZh: "淘氣的" }])).toHaveLength(1);
  });
});

describe("dictionary choices with two different shared senses", () => {
  const pairs: [WordRecord, WordRecord, WordRecord][] = [
      [
        { ...word("W003235", "courtesy", "LV4"), meaningZh: "禮貌；謙恭；好意；優待" },
        { ...word("W001526", "manner", "LV2"), meaningZh: "樣子；禮貌；風格；方式" },
        { ...word("W000455", "kind", "LV1"), meaningZh: "種類；性質；方式；親切的" },
      ],
      [
        { ...word("W001526", "manner", "LV2"), meaningZh: "樣子；禮貌；風格；方式" },
        { ...word("W000455", "kind", "LV1"), meaningZh: "種類；性質；方式；親切的" },
        { ...word("W006382", "amicable", "LV4"), meaningZh: "親切的" },
      ],
    [
      { ...word("W003151", "clarify", "LV4"), meaningZh: "澄清；闡明；使明晰" },
      { ...word("W006437", "clarification", "LV4"), meaningZh: "澄清；說明" },
      { ...word("W000285", "explain", "LV1"), meaningZh: "解釋；說明" },
    ],
    [
      { ...word("W006457", "restless", "LV4"), meaningZh: "坐不住的；坐立不安的；得不到休息的" },
      { ...word("W006466", "edgy", "LV4"), meaningZh: "坐立不安的；急躁的" },
      { ...word("W005483", "irritable", "LV6"), meaningZh: "易怒的；急躁的；應激性的；過敏的" },
    ],
    [
      { ...word("W006202", "estimation", "LV4"), meaningZh: "評價；預算" },
      { ...word("W003367", "estimate", "LV4"), meaningZh: "估計；判斷；評價" },
      { ...word("W001482", "judgment/judgement", "LV2"), wordVariants: ["judgment", "judgement"], meaningZh: "裁判；宣告；判決書；判斷；審判" },
    ],
    [
      { ...word("W006268", "eminent", "LV4"), meaningZh: "重要的；有影響力的" },
      { ...word("W003780", "prominent", "LV4"), meaningZh: "卓越的；顯著的；突出的；凸出的" },
      { ...word("W006350", "inspired", "LV4"), meaningZh: "受到啟發的；卓越的" },
    ],
  ];
  const others = [word("A", "basin"), word("B", "biology"), word("C", "blend")];

  for (const [left, middle, right] of pairs) {
    it(`excludes both meanings of ${middle.word} even with preferred choices`, () => {
      for (const end of [left, right]) {
        for (const [target, peer] of [[middle, end], [end, middle]]) {
          const preferred = [relation(target.word, peer.word)];
          expect(buildChoiceQuestion(target, [peer, ...others.slice(0, 2)], preferred)).toBeNull();
          expect(pickDistractors(target, [peer])).toEqual([]);
          expect(pickDistractors(target, others, 3, [peer])).toEqual(expect.arrayContaining(others));
        }
      }
    });

    it(`keeps the unrelated choices on either side of ${middle.word}`, () => {
      const target = word("T", "tenant");
      for (const ends of [[left, right], [right, left]]) {
        expect(pickDistractors(ends[0], [ends[1]])).toEqual([ends[1]]);
        const preferred = [ends[0], middle, ends[1]];
        const picked = pickDistractors(target, others, 3, preferred);
        expect(picked.slice(0, 2)).toEqual(ends);
        expect(picked).not.toContain(middle);
        expect(pickDistractors(target, [left, right], 3, [middle])).toEqual([middle]);
      }
    });
  }
});

describe("LV4 U21 page 228 equivalent translations", () => {
  const broke = { ...word("W003113", "broke", "LV4"), meaningZh: "一文不名的", pos: "adj.", posAll: ["adj."] };
  const penniless = { ...word("W006522", "penniless", "LV4"), meaningZh: "身無分文的", pos: "a.", posAll: ["a."] };
  const others = [word("A", "basin"), word("B", "biology"), word("C", "blend")];

  it("keeps the two source entries separate while recognizing their shared classroom meaning", () => {
    const entries = unit21.headwords.filter(row => row.sourcePage === 228 && ["broke", "penniless"].includes(row.word));
    expect(entries.map(row => [row.word, row.sourcePos, row.chapterMeaningsZh])).toEqual([
      ["broke", "a.", "身無分文的"], ["penniless", "a.", "身無分文的"],
    ]);
  });

  it.each([[broke, penniless], [penniless, broke]])("does not offer a second valid translation in either direction (%#)", (target, peer) => {
    const pool = [peer, ...others];
    const relations = [relation(target.word, peer.word)];
    for (const picked of [pickDistractors(target, pool), pickExamDistractors(target, pool, relations)]) {
      expect(picked).toHaveLength(3);
      expect(picked).not.toContain(peer);
    }
    expect(buildChoiceQuestion(target, [peer, ...others.slice(0, 2)], relations)).toBeNull();
    expect(buildChoiceQuestion(target, pool, relations)?.options).toContain(target);
  });

  it("keeps the first preferred label and fills the duplicate slot with another choice", () => {
    const target = word("T", "blink");
    const pool = [broke, penniless, ...others];
    const picked = pickExamDistractors(target, pool, [relation("blink", "broke"), relation("blink", "penniless")]);
    expect(picked[0]).toBe(broke);
    expect(picked[0].meaningZh).toBe("一文不名的");
    expect(picked).toHaveLength(3);
    expect(picked).not.toContain(penniless);
    const distinct = { ...broke, meaningZh: "打破（break 的過去式）" };
    expect(pickDistractors(penniless, [distinct])).toEqual([distinct]);
  });
});

describe("LV4 U21 and U22 dictionary choices for troublesome and disgusting", () => {
  const troublesome = { ...word("W003975", "troublesome", "LV4"), meaningZh: "麻煩的；令人討厭的", pos: "adj.", posAll: ["adj."] };
  const disgusting = { ...word("W006547", "disgusting", "LV4"), meaningZh: "令人厭惡的（修飾事物）", pos: "a.", posAll: ["a."] };
  const safe = [word("A", "blind"), word("B", "bright"), word("C", "brave")];

  it("keeps the narrower textbook gloss and the adjective for a person available", () => {
    const source = unit21.headwords.find(w => w.word === "troublesome" && w.sourcePage === 231);
    expect(source?.chapterMeaningsZh).toBe("棘手的；麻煩的");
    expect(unit22.headwords.find(w => w.word === "disgusting" && w.sourcePage === 237)?.chapterMeaningsZh)
      .toBe(disgusting.meaningZh);
    const narrower = { ...troublesome, meaningZh: source!.chapterMeaningsZh };
    const disgusted = { ...word("W006546", "disgusted", "LV4"), meaningZh: "感到厭惡的（修飾人）" };
    expect(pickDistractors(disgusting, [narrower, disgusted])).toHaveLength(2);
  });

  it.each([[disgusting, troublesome], [troublesome, disgusting]])("avoids overlapping labels even with relation priority (%#)", (target, peer) => {
    const preferred = [relation(target.word, peer.word)];
    const limited = [peer, ...safe.slice(0, 2)];
    expect(buildChoiceQuestion(target, limited)).toBeNull();
    expect(buildChoiceQuestion(target, limited, preferred)).toBeNull();
    expect(pickExamDistractors(target, [peer, ...safe], preferred)).toEqual(expect.arrayContaining(safe));
    expect(pickDistractors(target, [peer, ...safe])).toEqual(expect.arrayContaining(safe));
  });

  it("replaces the second overlapping distractor for another target", () => {
    const target = word("T", "busy");
    const preferred = [troublesome, disgusting].map(w => relation(target.word, w.word));
    const picked = pickExamDistractors(target, [troublesome, disgusting, ...safe], preferred);
    expect(picked).toHaveLength(3);
    expect(picked[0]).toBe(troublesome);
    expect(picked).not.toContain(disgusting);
  });
});

describe("LV4 U23 page 252 wind terms", () => {
  const cyclone = { ...word("W006578", "cyclone", "LV4"), meaningZh: "旋風；氣旋" };
  const tornado = { ...word("W005931", "tornado", "LV6"), meaningZh: "旋風；龍捲風；大雷雨" };
  const safe = [word("A", "bandage"), word("B", "plum"), word("C", "stocking")];

  it("keeps the distinct source glosses separate from the overlapping dictionary labels", () => {
    const terms = [...unit23.headwords, ...unit23.related].filter(r => r.sourcePage === 252 && ["cyclone", "tornado"].includes(r.word));
    expect(terms.map(r => [r.word, r.role, r.sourcePos, r.chapterMeaningsZh])).toEqual([
      ["cyclone", "unnumbered_headword", "n.", "旋風；氣旋"], ["tornado", "related", "n.", "龍捲風"],
    ]);
    expect(pickDistractors(cyclone, [{ ...tornado, meaningZh: "龍捲風" }])).toHaveLength(1);
    expect(pickDistractors(tornado, [{ ...cyclone, meaningZh: "氣旋" }])).toHaveLength(1);
  });

  it.each([[cyclone, tornado], [tornado, cyclone]])("avoids two answers starting with 旋風 (%#)", (target, peer) => {
    const preferred = [relation(target.word, peer.word)];
    const limited = [peer, ...safe.slice(0, 2)];
    expect(buildChoiceQuestion(target, limited)).toBeNull();
    expect(buildChoiceQuestion(target, limited, preferred)).toBeNull();
    expect(pickExamDistractors(target, [peer, ...safe], preferred)).toEqual(expect.arrayContaining(safe));
    expect(pickDistractors(target, [peer, ...safe])).toEqual(expect.arrayContaining(safe));
  });

  it("retains the first preferred label and uses a distinct fallback", () => {
    const target = word("T", "bandage");
    const pool = [cyclone, tornado, ...safe.slice(1)];
    const picked = pickExamDistractors(target, pool, [relation("bandage", "tornado"), relation("bandage", "cyclone")]);
    expect(picked).toHaveLength(3);
    expect(picked[0]).toBe(tornado);
    expect(picked[0].meaningZh).toBe("旋風；龍捲風；大雷雨");
    expect(picked).not.toContain(cyclone);
  });
});

describe("LV4 U05 ambiguous dictionary choices", () => {
  const pairs = [
    ["inadequate", "不適當的", "inappropriate", "不適當的；不妥當的"],
    ["eventually", "最後", "finally", "最後；終於"],
    ["consequently", "因此；所以", "hence", "因此；從此"],
    ["consequently", "因此；所以", "thereby", "因此"],
    ["therefore", "因此；所以", "thus", "如此；因此；到如此程度"],
    ["consequently", "因此；所以", "thus", "如此；因此；到如此程度"],
    ["thereby", "因此", "accordingly", "相應地；因此；於是"],
    ["thus", "如此；因此；到如此程度", "accordingly", "相應地；因此；於是"],
    ["inadequate", "不適當的", "naughty", "頑皮的；沒規矩的；不適當的；下流的"],
  ];
  const alternatives = [word("A", "candidate"), word("B", "bond"), word("C", "revolution")];

  it("keeps narrow readings that do not share the conflicting sense", () => {
    const therefore = { ...word("W001901", "therefore"), meaningZh: "因此；所以" };
    const thus = { ...word("W001907", "thus"), meaningZh: "如此" };
    const accordingly = { ...word("W005021", "accordingly"), meaningZh: "相應地" };
    const inadequate = { ...word("W006198", "inadequate"), meaningZh: "不適當的" };
    const naughty = { ...word("W001569", "naughty"), meaningZh: "頑皮的" };
    expect(pickDistractors(therefore, [thus, accordingly])).toHaveLength(2);
    expect(pickDistractors(inadequate, [naughty])).toEqual([naughty]);
  });

  it("pins the textbook readings independently of the dictionary display labels", () => {
    const terms = [...unit5.headwords, ...unit5.related].filter(r =>
      ["consequently", "eventually", "inadequate", "inappropriate", "therefore", "finally"].includes(r.word));
    expect(terms.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [45, "consequently", "因此；所以"], [47, "eventually", "終究；到頭來"],
      [48, "inadequate", "不適當的"], [50, "inappropriate", "不適當的；不妥當的"],
      [45, "therefore", "因此"], [47, "finally", "最後"],
    ]);
  });

  it.each(pairs)("excludes %s (%s) and %s (%s) in either direction", (a, first, b, second) => {
    const left = { ...word("L", a), meaningZh: first };
    const right = { ...word("R", b), meaningZh: second };
    for (const [target, peer] of [[left, right], [right, left]]) {
      const preferred = [relation(target.word, peer.word)];
      const short = [peer, ...alternatives.slice(0, 2)];
      expect(buildChoiceQuestion(target, short)).toBeNull();
      expect(buildChoiceQuestion(target, short, preferred)).toBeNull();
      expect(pickExamDistractors(target, [peer, ...alternatives], preferred)).toEqual(expect.arrayContaining(alternatives));
    }
  });

  it("keeps the preferred wording and still allows a different reading", () => {
    const target = word("T", "eventual");
    const first = { ...word("F", "finally"), meaningZh: "最後；終於" };
    const second = { ...word("E", "eventually"), meaningZh: "最後" };
    const selected = pickExamDistractors(target, [first, second, ...alternatives], [
      relation("eventual", "finally"), relation("eventual", "eventually"),
    ]);
    expect(selected[0]).toBe(first);
    expect(selected[0].meaningZh).toBe("最後；終於");
    expect(selected).not.toContain(second);
    const other = { ...first, meaningZh: "終於" };
    expect(pickDistractors(second, [other])).toEqual([other]);
  });
});

describe("LV4 related choices", () => {
  const pairs = [
    ["complicated", "複雜的", "complex", "綜合體；情結；絡合物；複雜的", "綜合體"],
    ["dependable", "可靠的；穩定的", "reliable", "可靠的；可信賴的；確實的", "確實的"],
    ["concentrated", "集中的", "intensive", "加強的；內涵的；集中的；加強器", "加強器"],
    ["mainly", "主要地", "largely", "大量地；很多地；大半地", "大量地"],
    ["determination", "決心；果斷；判定；測定", "resolve", "（動詞）解決；決定；分解；使分解；（名詞）決心", "解決"],
    ["co-worker", "同事", "colleague", "同事；同僚", "同僚"],
    ["proposition", "（尤指商業上的）提議／案", "proposal", "提議；計劃；求婚；提案", "求婚"],
    ["collaborate", "合作", "cooperate", "合作；協力；配合", "協力"],
    ["collaborate", "合作", "collaboration", "合作；勾結；通敵賣國者；奸細", "勾結"],
    ["handbook", "手冊；指南", "manual", "（名詞）手冊；指南；（形容詞）手的；手動的；體力的", "手動的"],
    ["squabble", "爭吵；口角", "quarrel", "吵架；反目；怨言；方頭鑿", "反目"],
    ["renewal", "更新", "renew", "使更新；使恢復；復興；修補", "修補"],
    ["eminent", "重要的；有影響力的", "prominent", "卓越的；顯著的；突出的；凸出的", "凸出的"],
    ["incidental", "附帶的", "incident", "事件；事變；小事；附帶的", "事件"],
    ["precisely", "精確地", "exactly", "精準地；正好地", "正好地"],
    ["certainly", "必定地", "definitely", "絕對；非常", "非常"],
    ["consultant", "顧問；徵詢意見者；顧問醫師", "adviser/advisor", "顧問；勸告者；指導教師", "指導教師"],
    ["secluded", "與世隔絕的", "isolated", "隔絕的；孤立的", "孤立的"],
    ["well-being", "福祉", "welfare", "福利；安寧；幸福；福利事業", "福利事業"],
    ["demerit", "缺點", "disadvantage", "缺點；不利；壞處", "不利"],
    ["demerit", "缺點", "objection", "異議；反對；不喜歡；缺點", "反對"],
    ["differently", "不同地", "otherwise", "否則；不同地；別的方式", "否則"],
    ["troubling", "令人煩惱的", "disturbing", "令人不安的", "打擾的"],
    ["troubling", "令人煩惱的", "worrying", "令人擔憂的", "擔心的"],
    ["foretell", "預言", "predict", "預知；預言；預報", "預報"],
    ["foretell", "預言", "prediction", "預言；預報；預測", "預測"],
    ["implementation", "實施；執行", "enforcement", "強迫；執行；堅持；予以強制執行；強制", "強制"],
    ["epoch", "時代", "era", "時代；紀元；時期", "紀元"],
    ["dependant", "扶養親屬；眷屬（英式拼法）", "dependent", "依賴他人者；依賴的；從屬的", "依賴的"],
    ["reasoning", "推理", "logic", "邏輯；邏輯學；推理的方法；推理", "邏輯學"],
    ["unreasonable", "不講理的", "brutal", "殘忍的；野蠻的；不講理的", "野蠻的"],
    ["admittance", "（常指實際或實體的）進入（非抽象的進入）", "admission", "准許進入；入場費；錄用；承認", "入場費"],
    ["ceaseless", "不停的", "continuous", "連續的；繼續的；連續不斷的", "繼續的"],
    ["endlessly", "不停地", "continuously", "持續不斷地", "持續地"],
    ["eyewitness", "目擊者", "witness", "證人；目擊者；證據；證詞", "證詞"],
    ["domineering", "跋扈的", "bossy", "跋扈的；頤指氣使的", "頤指氣使的"],
    ["domination", "統治；支配", "dominate", "支配；佔優勢", "佔優勢"],
    ["perpetual", "永遠的", "permanent", "永久的；不變的；固定的；持久的", "固定的"],
    ["fortress", "要塞", "fort", "堡壘；要塞；易貨站；設要塞保衛", "易貨站"],
    ["primeval", "原始的", "primitive", "（形容詞）原始的；上古的；簡陋的；（另有名詞用法）原始人；早期藝術家", "簡陋的"],
    ["human being", "人類", "human", "人；人類；人類的；似人類的；人性的", "人性的"],
    ["human being", "人類", "mankind/humankind", "人類；（mankind 另可指）男性", "男性"],
    ["human being", "人類", "humanity", "人性；人類；博愛", "博愛"],
    ["human being", "人類", "man", "男人；人類；人；為...配備人手", "男人"],
    ["human being", "人類", "mortal", "生物；人類；不免一死的；人類的", "不免一死的"],
    ["humane", "人道的", "humanitarian", "人道的；人道主義者", "人道主義者"],
    ["sadness", "悲傷", "sorrow", "悲傷；哀惜；不幸；懊悔", "懊悔"],
    ["faithfulness", "忠誠", "loyalty", "忠貞；忠誠；忠實；忠心", "忠貞"],
    ["appraise", "評估", "evaluate", "評估；評價；賦值", "賦值"],
    ["appraisal", "評估", "evaluation", "評估；估價；求值；鑑定", "求值"],
    ["appraise", "評估", "assess", "估定；對...徵稅；評定；估計；評估", "對...徵稅"],
    ["appraisal", "評估", "assessment", "估定；對...徵稅；評定；估計；評估", "估定"],
    ["tiring", "累人的", "tiresome", "累人的；煩人的", "煩人的"],
    ["tiredness", "疲勞", "fatigue", "疲乏；疲勞；使疲勞；使心智衰弱", "使心智衰弱"],
    ["mystical", "神祕的", "mysterious", "神祕的；難解的；不可思議的", "難解的"],
    ["mystic", "神祕的", "mysterious", "神祕的；難解的；不可思議的", "不可思議的"],
    ["fictional", "虛構的", "mythical", "神話的；虛構的", "神話的"],
    ["err", "犯錯", "mistake", "錯誤；誤會；犯錯；誤認", "誤認"],
    ["chitchat", "閒聊", "gossip", "閒聊；隨筆；流言；愛講閒話的人", "隨筆"],
    ["earphone", "耳機；聽筒", "headphone(s)", "戴在頭上的收話器；耳機；頭載數話器；聽筒；頭戴式受話器（headphone的複數形式）", "頭戴式受話器"],
    ["earphone", "耳機；聽筒", "telephone/phone", "電話；電話機；打電話；受話器；耳機", "打電話"],
    ["lifesaver", "救生員", "lifeguard", "衛兵；禁衛軍；救生員", "衛兵"],
    ["limited", "有限的", "finite", "有限的；有窮的；限定的；有限物", "有窮的"],
    ["overstate", "過於誇大", "exaggerate", "誇大；誇張", "誇張"],
    ["overstate", "過於誇大", "magnify", "放大；擴大；讚美；誇大", "放大"],
    ["kindness", "仁慈", "mercy", "仁慈；寬恕；慈悲；憐憫", "寬恕"],
    ["heartless", "無情的", "rocky", "岩石的；多石的；像岩石的；無情的；艱難的；不順利的", "岩石的"],
    ["heartless", "無情的", "relentless", "無情的；冷酷的；殘酷的", "冷酷的"],
    ["heartless", "無情的", "ruthless", "無情的；殘忍的；毫不留情的；徹底的", "殘忍的"],
    ["hindrance", "障礙", "rub", "摩擦；困難；障礙；磨損處", "摩擦"],
    ["hindrance", "障礙", "dam", "水壩；障礙；控制；築壩", "水壩"],
    ["hindrance", "障礙", "barrier", "障礙；柵欄；勢壘；阻片", "柵欄"],
    ["hindrance", "障礙", "obstacle", "障礙；妨害物；阻礙", "妨害物"],
    ["hindrance", "障礙", "handicap", "障礙；困難；不利條件；加障礙於", "不利條件"],
    ["hindrance", "障礙", "hedge", "樹籬；障礙；套頭交易；用樹籬圍", "樹籬"],
    ["hindrance", "障礙", "hurdle", "障礙；跳欄；臨時活動籬笆；用籬笆圍", "跳欄"],
    ["fantasize", "幻想", "fancy", "想象力；幻想；喜好；想象的", "喜好"],
    ["fantasize", "幻想", "vision", "視覺；眼光；視力；幻想", "眼光"],
    ["fantasize", "幻想", "fantasy", "幻想；想象的產物", "想象的產物"],
    ["fantasize", "幻想", "illusion", "幻影；錯覺；幻想", "錯覺"],
    ["bridesmaid", "伴娘", "maid of honor", "（首席）伴娘", "首席"],
    ["clarification", "澄清；說明", "clarify", "澄清；闡明；使明晰", "闡明"],
    ["clarification", "澄清；說明", "clear", "清楚的；明確的；清澈的；晴朗的；清晰地；（動詞）清理；清空；澄清", "晴朗的"],
    ["explain", "解釋；說明", "clarification", "澄清；說明", "澄清"],
    ["explain", "解釋；說明", "say", "說；講；念；說明", "講"],
    ["explain", "解釋；說明", "description", "描述；說明；種類；說明書(物品)", "種類"],
    ["explain", "解釋；說明", "state", "陳述；說明；狀態；州；國家", "州"],
    ["explain", "解釋；說明", "explanation", "解釋；說明；辯解；表明", "辯解"],
    ["explain", "解釋；說明", "commentary", "註釋；評論；說明；評註", "評論"],
    ["explain", "解釋；說明", "declaration", "宣告；說明；宣佈", "宣佈"],
    ["explain", "解釋；說明", "specify", "詳列；指定；說明", "指定"],
    ["explain", "解釋；說明", "caption", "說明；字幕；標題；加上標題", "字幕"],
    ["explain", "解釋；說明", "illuminate", "照明；用燈裝飾；闡明；說明", "照明"],
    ["explain", "解釋；說明", "narrate", "說故事；說明；敘述", "敘述"],
    ["explain", "解釋；說明", "statement", "陳述；聲明；說明；（銀行等的）對帳單", "聲明"],
    ["unlimited", "無限制的", "unconditional", "無條件的；無限制的；絕對的；無保留的", "無條件的"],
    ["boundless", "無窮的", "infinite", "無限；神；無窮的；無限的", "無限的"],
    ["endlessly", "不停地", "restlessly", "不安地；不停地", "不安地"],
    ["edgy", "坐立不安的；急躁的", "restless", "坐不住的；坐立不安的；得不到休息的", "坐不住的"],
    ["irritable", "易怒的；急躁的；應激性的；過敏的", "edgy", "坐立不安的；急躁的", "坐立不安的"],
    ["correction", "改正", "correct", "正確的；合適的；改正；訂正", "正確的"],
    ["correction", "改正", "cure", "治療；治癒；治療法；改正", "治療法"],
    ["correction", "改正", "reform", "改革；改正；改造；改過", "改造"],
    ["modification", "修改", "mend", "改進；修補；好轉；修改", "好轉"],
    ["modification", "修改", "amend", "修改；改善；改良；改過自新", "改善"],
    ["amendment", "修正", "revise", "校訂；修正；改樣；校正", "校正"],
    ["amendment", "修正", "revision", "校訂；修正；修訂本；修訂版", "修訂版"],
    ["amendment", "修正", "modify", "修正；變更；修飾；緩和", "變更"],
    ["triumphant", "勝利的", "victor", "勝利者；勝利的", "勝利者"],
    ["adoption", "採用；採納；收養", "adopt", "採用；正式通過；收養；接受", "接受"],
    ["adopt", "採用；正式通過；收養；接受", "adoption", "採用；採納；收養", "採納"],
    ["adoption", "採用；採納；收養", "introduce", "介紹；引入；採用；輸入", "引入"],
    ["adoption", "採用；採納；收養", "introduction", "介紹；傳入；採用；初步；引言；序", "引言"],
    ["adopt", "採用；正式通過；收養；接受", "affiliate", "使緊密聯繫；使附屬；接納；收養", "接納"],
    ["rewarding", "有報酬的；值得的", "worth", "價值；財產；值...的；值得的", "財產"],
    ["rewarding", "有報酬的；值得的", "worthy", "（形容詞）有價值的；可敬的；值得的；（另有名詞用法，常帶詼諧）傑出人物", "可敬的"],
    ["categorization", "分類", "sort", "（名詞）種類；方式；品質；態度；（動詞）整理；分類", "品質"],
    ["categorization", "分類", "category", "種類；類項；分類", "類項"],
    ["categorization", "分類", "classification", "分類；分級；分粒", "分粒"],
    ["categorization", "分類", "classify", "分類；歸類；分等；分級", "分等"],
    ["categorization", "分類", "categorize", "將……分類", "歸類標記"],
    ["fall down", "倒塌", "collapse", "崩潰；倒塌；虛脫；瓦解", "崩潰"],
    ["man-made", "人造的", "artificial", "人造的；假的；非原地產的；人工的", "假的"],
    ["man-made", "人造的", "synthetic", "合成物質；綜合(性)的；人造的；合成的", "合成物質"],
    ["perspiration", "流汗；努力", "effort", "努力；成就", "成就"],
    ["perspiration", "流汗；努力", "struggle", "（名詞）鬥爭；努力；奮鬥；掙扎；難事；（動詞）努力；奮鬥；掙扎", "掙扎"],
    ["perspiration", "流汗；努力", "labor", "勞動；努力；工作；勞工", "勞工"],
    ["perspiration", "流汗；努力", "strive", "努力；奮鬥；鬥爭", "鬥爭"],
    ["perspiration", "流汗；努力", "endeavor", "努力；盡力", "盡力"],
    ["penalize", "懲罰", "punish", "（動詞）處罰；懲罰；嚴厲對待；（相關名詞 punishment）刑罰；罰", "嚴厲對待"],
    ["penalize", "懲罰", "discipline", "訓練；紀律；懲罰", "紀律"],
    ["penalize", "懲罰", "punishment", "處罰；懲罰；嚴厲對待；刑罰；罰", "刑罰"],
    ["a rubber band", "橡皮筋", "elastic", "鬆緊帶；橡皮筋；有彈性的；能伸縮的", "有彈性的"],
    ["charming", "迷人的", "glamorous", "富有魅力的；迷人的", "富有魅力的"],
    ["charming", "迷人的", "attractive", "吸引人的；有魅力的；有吸引力的；有迷惑力的", "吸引人的"],
    ["charming", "迷人的", "charismatic", "有魅力的", "具領袖氣質的"],
    ["wreckage", "殘骸", "wreck", "失事；殘骸；破壞；使失事", "失事"],
    ["manner", "樣子；禮貌；風格；方式", "politeness", "禮貌", "有禮的行為"],
    ["thorny", "棘手的", "awkward", "笨拙的；棘手的；不熟練的；令人尷尬的", "笨拙的"],
    ["thorny", "棘手的", "stubborn", "頑固的；不聽話的；執拗的；棘手的", "頑固的"],
    ["thorny", "棘手的", "tricky", "狡猾的；機敏的；棘手的；難處理的", "狡猾的"],
    ["wording", "措詞", "phrase", "慣用語；詞組；成語；措詞；（動詞）以言語表達；措辭", "詞組"],
    ["burglary", "盜竊", "theft", "盜竊；失竊；盜竊罪；贓物", "贓物"],
    ["vulgar", "粗俗的；下流的", "coarse", "粗糙的；下等的；粗俗的；粗略的", "粗糙的"],
    ["naughty", "頑皮的；沒規矩的；不適當的；下流的", "vulgar", "粗俗的；下流的", "粗俗的"],
    ["naughty", "頑皮的；沒規矩的；不適當的；下流的", "nasty", "污穢的；下流的；險惡的", "險惡的"],
    ["naughty", "頑皮的；沒規矩的；不適當的；下流的", "spicy", "香的；多香料的；辛辣的；下流的", "辛辣的"],
    ["intuitive", "直覺的", "instinctive", "本能的；天生的；直覺的", "本能的"],
    ["digit", "（從 0 到 9 的任何一個）數字", "figure", "數字；價格；圖形；形狀", "圖形"],
    ["digit", "（從 0 到 9 的任何一個）數字", "number", "數；數字；數目；號碼", "號碼"],
    ["industrious", "勤勞的", "diligent", "勤勉的；用功的", "用功的"],
    ["industrious", "勤勞的", "assiduous", "勤奮的", "專心的"],
    ["industrious", "勤勞的", "hardworking", "努力的", "辛苦的"],
    ["sicken", "使噁心；使厭惡", "disgust", "厭惡；嫌惡；令人厭惡；使作嘔", "嫌惡"],
    ["sickening", "令人作嘔的", "disgusting", "令人厭惡的（修飾事物）", "令人震驚的"],
    ["sickening", "令人作嘔的", "sick", "（形容詞）有病的；不舒服的；噁心的；厭倦的（sick of）；（the sick，形容詞名詞化）病人", "有病的"],
    ["sickening", "令人作嘔的", "lousy", "差勁的；糟糕的；污穢的；噁心的；生蝨的", "差勁的"],
    ["miserly", "吝嗇的", "shabby", "衣衫襤褸的；低劣的；破舊的；吝嗇的", "破舊的"],
    ["miserly", "吝嗇的", "stingy", "（讀音 /ˈstɪndʒi/）小氣的；吝嗇的；缺乏的；（另一讀音 /ˈstɪŋi/，非正式）有刺的（指會刺痛、能蜇人的）", "有刺的"],
    ["miserly", "吝嗇的", "tight", "緊的；密封的；吝嗇的；嚴厲的", "密封的"],
    ["miserly", "吝嗇的", "mean", "表示；意指；打算；對某人重要；低劣的；卑賤的；簡陋的；吝嗇的；刻薄的", "意指"],
    ["copter", "直昇機", "helicopter", "直升機；由直升機運送；乘直升機", "運送"],
    ["copter", "直昇機", "chopper", "直昇機（非正式說法）", "切肉刀"],
    ["fishbowl", "（小型如碗狀的）魚缸", "aquarium", "水族館；水族箱；養魚池；水草缸；培養缸", "水族館"],
    ["motherland", "祖國", "land", "陸地；地面；地界；地產；祖國；降落", "降落"],
    ["motherland", "祖國", "homeland", "本國；故國；祖國；故鄉", "故鄉"],
    ["binoculars", "雙筒望遠鏡（恆用複數）", "glasses", "眼鏡；雙筒望遠鏡；玻璃（glass的複數形式）；格拉斯", "眼鏡"],
    ["cruiser", "遊艇", "yacht", "快艇；遊艇；駕遊艇；乘遊艇", "駕遊艇"],
    ["tricky", "狡猾的；機敏的；棘手的；難處理的", "crafty", "奸詐的", "精巧的"],
    ["tricky", "狡猾的；機敏的；棘手的；難處理的", "foxy", "狡猾的", "狐狸般的"],
    ["tricky", "狡猾的；機敏的；棘手的；難處理的", "cunning", "（形容詞）狡猾的；巧妙的；（美式）可愛的；（名詞）狡猾；狡詐", "巧妙的"],
    ["tricky", "狡猾的；機敏的；棘手的；難處理的", "sly", "狡猾的；詭密的；俏皮的；偷偷摸摸的", "偷偷摸摸的"],
    ["tricky", "狡猾的；機敏的；棘手的；難處理的", "subtle", "敏銳的；精細的；狡猾的；稀薄的", "稀薄的"],
    ["tricky", "狡猾的；機敏的；棘手的；難處理的", "pretty", "漂亮的；優美的；機靈的；狡猾的；（副詞）相當地", "漂亮的"],
    ["streak", "條紋；痕", "stripe", "斑紋；條紋；紋", "紋"],
    ["mineworker", "礦工", "miner", "礦工；開礦機；坑道工兵", "開礦機"],
    ["kayak", "（愛斯基摩人用的）獨木舟", "canoe", "獨木舟；輕舟；乘獨木舟；用獨木舟運", "輕舟"],
    ["beehive", "蜂巢", "hive", "（名詞）蜂房；蜂巢；鬧區；蜜蜂羣；（動詞）進入蜂房；將蜜蜂收進蜂房；儲藏", "鬧區"],
    ["unlawful", "不合法的", "illegal", "非法的", "違規的"],
    ["destitute", "貧困的", "needy", "貧窮的；貧困的；生活艱苦的；極需關懷／情感支持的", "極需關懷的"],
    ["destitute", "貧困的", "poor", "貧窮的；貧乏的；不幸的；可憐的；差的", "差的"],
    ["distasteful", "使人不愉快的", "offensive", "令人不快的；侮辱的；攻擊性的；攻擊的；（名詞）進攻；攻勢", "進攻"],
    ["killer", "殺手", "murderer", "兇手；殺人者；謀害者；謀殺犯", "謀害者"],
    ["killer", "殺手", "assassin", "刺客", "暗殺者"],
    ["sorrow", "悲傷；哀惜；不幸；懊悔", "remorse", "懊悔；自責", "自責"],
    ["sorrow", "悲傷；哀惜；不幸；懊悔", "regret", "遺憾；後悔；悔恨；抱歉", "抱歉"],
    ["nuisance", "令人討厭的人或事物", "pest", "令人討厭之物；有害之物；害蟲；瘟疫", "害蟲"],
    ["nuisance", "令人討厭的人或事物", "bore", "令人討厭的人；激浪；槍膛；孔；（動詞）使厭煩；鑽孔", "鑽孔"],
    ["nuisance", "令人討厭的人或事物", "annoyance", "煩惱；打擾；可厭之事；使人煩惱的事物", "打擾"],
    ["nuisance", "令人討厭的人或事物", "creep", "爬；徐行；蠕動；蔓延；（名詞）令人不快的人；緩慢移動或變形", "爬"],
    ["nourishing", "營養的", "nutritious", "滋養的；營養的；有營養的", "富含養分的"],
    ["nourishing", "營養的", "nutrient", "營養的；滋養的；營養物；滋養物", "營養物"],
    ["devoted", "忠實的", "faithful", "忠實的；詳確的；可靠的；信徒", "信徒"],
    ["loyal", "忠誠的；忠實的；忠貞的", "faithful", "忠實的；詳確的；可靠的；信徒", "信徒"],
    ["true", "真實的；正確的；忠誠的；可靠的；（副詞）準確地；（動詞）校準", "faithful", "忠實的；詳確的；可靠的；信徒", "信徒"],
    ["devoted", "忠實的", "true", "真實的；正確的；忠誠的；可靠的；（副詞）準確地；（動詞）校準", "校準"],
    ["loyal", "忠誠的；忠實的；忠貞的", "true", "真實的；正確的；忠誠的；可靠的；（副詞）準確地；（動詞）校準", "校準"],
    ["virtuous", "有品德的；清高的", "noble", "貴族；高貴的；高尚的；貴族的", "貴族"],
    ["immoral", "不道德的", "shameful", "可恥的；丟臉的；不道德的；淫猥的", "丟臉的"],
    ["specifically", "尤其，特別地", "especially", "尤其；特別；格外", "格外"],
    ["particularly", "特別地", "specifically", "尤其，特別地", "具體地"],
    ["specially", "特別地", "especially", "尤其；特別；格外", "格外"],
    ["farming", "農業", "agriculture", "農業；農學", "農學"],
    ["worried", "擔心的", "fearful", "可怕的；恐怕的；擔心的", "可怕的"],
    ["apprehensive", "憂慮的", "anxious", "憂慮的；發愁的；渴望的", "渴望的"],
    ["longing", "渴望的", "anxious", "憂慮的；發愁的；渴望的", "憂慮的"],
    ["longing", "渴望的", "eager", "熱心的；渴望的；熱望的", "熱心的"],
    ["longing", "渴望的", "hungry", "飢餓的；荒年的；渴望的；不毛的", "飢餓的"],
    ["longing", "渴望的", "thirsty", "口渴的；渴望的；乾燥的", "口渴的"],
    ["untidy", "凌亂的", "sloppy", "凌亂的；邋遢的；粗心的；泥濘的；潮溼的", "泥濘的"],
    ["occasionally", "偶爾", "sometimes", "（副詞）有時；偶爾；（另列形容詞用法）以前的；偶爾的；（原摘要其他對應待核）某一時間的", "以前的"],
    ["furthermore", "此外；而且", "besides", "除……之外；而且；此外；（古副詞義）在旁邊", "除……之外"],
    ["furthermore", "此外；而且", "moreover", "而且；此外", "另外"],
    ["besides", "除……之外；而且；此外；（古副詞義）在旁邊", "moreover", "而且；此外", "再者"],
    ["decorate", "裝飾", "decoration", "裝飾；裝飾品", "裝飾品"],
    ["require", "需要；要求", "request", "請求；需要；申請書；要求", "申請書"],
    ["investigate", "調查；審查", "investigation", "調查；審查；調查研究", "調查研究"],
    ["barely", "幾乎不", "hardly", "剛剛；幾乎不；勉強是", "剛剛"],
    ["barely", "幾乎不", "scarcely", "幾乎不；簡直不；一定不；僅僅", "僅僅"],
    ["hardly", "剛剛；幾乎不；勉強是", "scarcely", "幾乎不；簡直不；一定不；僅僅", "僅僅"],
    ["merely", "僅僅", "scarcely", "幾乎不；簡直不；一定不；僅僅", "簡直不"],
    ["disappear", "消失；不見", "vanish", "消失；不見；成為零", "成為零"],
    ["lively", "活潑的；鮮明的；生動的", "vivid", "生動的；鮮明的；鮮豔的；活潑的", "鮮豔的"],
    ["stroll", "閒逛；漫步", "roam", "漫遊；閒逛；徜徉；漫步", "徜徉"],
    ["amazement", "驚愕；驚異", "astonishment", "驚異；驚愕；使人驚異的事物", "使人驚異的事物"],
    ["hotel", "旅館；客棧", "inn", "旅館；客棧；住旅館", "住旅館"],
    ["indoor", "戶內的；室內的", "indoors", "在戶內；戶內的；室內的", "在戶內"],
    ["prison", "監獄；監禁；拘留所", "jail", "監牢；監獄；拘留所；監禁", "監牢"],
    ["baggage", "行李", "luggage", "行李；皮箱", "皮箱"],
    ["necktie", "領帶", "tie", "帶子；線；鞋帶；領帶；綁；束；（比分）平手", "平手"],
    ["pollution", "污染；玷污", "pollute", "污染；弄髒；玷污", "弄髒"],
    ["barber", "理髮師", "hairdresser", "美髮師；理髮師", "美髮師"],
    ["pull", "拉；拖；拔；牽", "tow", "拖；拖繩；拖輪；拉", "拖繩"],
    ["underneath", "在下面；在...的下面", "below", "在下面；在……下方；低於（程度／數量）", "低於（程度／數量）"],
    ["stop", "停止；車站；逗留；填塞", "halt", "停止；立定；休息；使停止", "立定"],
    ["entry", "登錄；條目；進入；入口", "entrance", "入口；進入點；入場；入學；進入許可／權利", "入學"],
    ["meanwhile", "其時；其間；同時；於此時", "meantime", "間隔時間；其時；其間", "間隔時間"],
    ["holy", "神聖的；聖潔的；至善的；神聖的東西", "divine", "（形容詞）神的；神聖的；非凡的；（另有名詞用法）神學家", "神學家"],
    ["holy", "神聖的；聖潔的；至善的；神聖的東西", "sacred", "神聖的；獻給上帝的；莊嚴的；祭祀的", "祭祀的"],
    ["divine", "（形容詞）神的；神聖的；非凡的；（另有名詞用法）神學家", "sacred", "神聖的；獻給上帝的；莊嚴的；祭祀的", "莊嚴的"],
    ["precious", "寶貴的；珍貴的；過於精緻的；珍愛的；（非正式副詞）非常；極其", "valuable", "有價值的；貴重的；寶貴的；可估價的", "可估價的"],
    ["miracle", "奇蹟；奇事", "wonder", "奇蹟；驚奇；驚愕；想知道", "想知道"],
    ["horrible", "可怕的；糟透的；極討厭的", "terrible", "可怕的；令人恐懼的；極壞的", "令人恐懼的"],
    ["horrible", "可怕的；糟透的；極討厭的", "awful", "可怕的；糟糕的；令人不適的；令人敬畏的／莊嚴的；（古語）虔敬的", "虔敬的"],
    ["terrible", "可怕的；令人恐懼的；極壞的", "awful", "可怕的；糟糕的；令人不適的；令人敬畏的／莊嚴的；（古語）虔敬的", "令人敬畏的／莊嚴的"],
    ["jump", "跳躍；跳動；暴漲；驚跳", "leap", "跳躍；劇增；急變；被越過之物", "被越過之物"],
    ["brave", "勇敢的；美好的；華麗的；勇敢者", "courageous", "勇敢的；大膽的；有膽量的", "有膽量的"],
    ["timid", "膽小的；羞怯的", "cowardly", "怯懦的；懦弱的；膽小的", "怯懦的"],
    ["hallway", "門廳；玄關；走廊", "corridor", "走廊；迴廊；人口密集地帶", "人口密集地帶"],
    ["amusing", "好笑的；有趣的", "interesting", "有趣的", "引起注意的"],
    ["amusing", "好笑的；有趣的", "lovely", "可愛的；有趣的；美好的；令人愉快的", "可愛的"],
    ["amusing", "好笑的；有趣的", "funny", "好笑的；有趣的；滑稽的；滑稽人物", "滑稽人物"],
    ["amusing", "好笑的；有趣的", "colorful", "華美的；富有色彩的；有趣的", "富有色彩的"],
    ["interesting", "有趣的", "lovely", "可愛的；有趣的；美好的；令人愉快的", "可愛的"],
    ["interesting", "有趣的", "funny", "好笑的；有趣的；滑稽的；滑稽人物", "滑稽人物"],
    ["interesting", "有趣的", "colorful", "華美的；富有色彩的；有趣的", "富有色彩的"],
    ["lovely", "可愛的；有趣的；美好的；令人愉快的", "funny", "好笑的；有趣的；滑稽的；滑稽人物", "滑稽人物"],
    ["lovely", "可愛的；有趣的；美好的；令人愉快的", "colorful", "華美的；富有色彩的；有趣的", "富有色彩的"],
    ["funny", "好笑的；有趣的；滑稽的；滑稽人物", "colorful", "華美的；富有色彩的；有趣的", "富有色彩的"],
    ["telegram", "電報訊息", "wire", "電線；電報；電信；鐵絲網", "鐵絲網"],
    ["telegram", "電報訊息", "telegraph", "電報；電報機；打電報；打電報給", "電報機"],
    ["wire", "電線；電報；電信；鐵絲網", "telegraph", "電報；電報機；打電報；打電報給", "電報機"],
    ["sledge", "雪橇", "sleigh", "大型敞篷雪橇", "馬車"],
    ["notwithstanding", "儘管", "despite", "輕視；憎恨；雖然；儘管", "輕視"],
    ["although", "雖然；儘管", "despite", "輕視；憎恨；雖然；儘管", "憎恨"],
    ["apprehension", "憂慮", "anxiety", "焦慮；憂慮；令人焦慮的事", "令人焦慮的事"],
    ["apprehension", "憂慮", "tremble", "戰慄；顫抖；憂慮；搖晃", "搖晃"],
    ["recuperation", "復元", "recovery", "恢復；復原；痊癒；重獲", "重獲"],
    ["repute", "名譽（不可數）", "reputation", "名譽；名聲；聲望；公認證據", "公認證據"],
    ["troublesome", "麻煩的；令人討厭的", "annoying", "討厭的；煩人的", "煩人的"],
    ["annoying", "討厭的；煩人的", "poisonous", "有毒的；惡毒的；討厭的", "有毒的"],
    ["dependable", "可靠的；穩定的", "authentic", "可靠的；可信的；真正的；被認證的", "真正的"],
    ["dependable", "可靠的；穩定的", "faithful", "忠實的；詳確的；可靠的；信徒", "忠實的"],
    ["dependable", "可靠的；穩定的", "secure", "無慮的；安心的；安全的；可靠的；（動詞）獲得", "安全的"],
    ["withdrawal", "提款；撤退；收回", "withdraw", "撤回；取回；撤消；使撤退", "撤消"],
    ["withdrawal", "提款；撤退；收回", "retire", "隱居；引退；退役；退休；撤退", "引退"],
    ["withdrawal", "提款；撤退；收回", "retirement", "隱居；引退；退役；退休；撤退", "退休"],
    ["withdrawal", "提款；撤退；收回", "retreat", "休息寓所；撤退；隱居；退避", "休息寓所"],
    ["monumental", "巨大的", "enormous", "巨大的；龐大的", "數量繁多的"],
    ["monumental", "巨大的", "gigantic", "巨人般的；巨大的", "巨人般的"],
    ["monumental", "巨大的", "mountainous", "多山的；如山的；巨大的", "多山的"],
    ["monumental", "巨大的", "tremendous", "巨大的；非常的；可怕的", "可怕的"],
    ["monumental", "巨大的", "vast", "巨大的；廣大的；非常的；大量的", "廣大的"],
    ["gratefulness", "感激", "gratitude", "感激之情", "恩惠"],
    ["gratefulness", "感激", "appreciation", "感激；賞識；鑑別；漲價", "漲價"],
    ["gratefulness", "感激", "thankfulness", "感謝", "謝詞"],
    ["manner", "樣子；禮貌；風格；方式", "courtesy", "禮貌；謙恭；好意；優待", "優待"],
    ["amicable", "親切的", "kind", "種類；性質；方式；親切的", "種類"],
    ["amicable", "親切的", "friendly", "友好的；親切的；互助的；友善地", "互助的"],
    ["amicable", "親切的", "pleasant", "愉快的；可愛的；活潑的；親切的", "活潑的"],
    ["amicable", "親切的", "gracious", "親切的；慈善的", "慈善的"],
    ["immature", "不成熟的", "juvenile", "少年；少年讀物；少年的；不成熟的", "少年讀物"],
    ["immature", "不成熟的", "premature", "早產的；過早的；不成熟的；早產兒", "早產的"],
    ["exactness", "準確", "accuracy", "精確；正確；準確度", "正確"],
    ["permanent", "永久的；不變的；固定的；持久的", "enduring", "持久的；永久的", "忍耐的"],
    ["permanent", "永久的；不變的；固定的；持久的", "durable", "持久的；耐用的", "耐用的"],
    ["endurable", "可忍受的", "acceptable", "可接受的；合意的；可忍受的", "合意的"],
    ["aristocratic", "貴族的", "noble", "貴族；高貴的；高尚的；貴族的", "高尚的"],
    ["pocket money", "零用錢（英）", "allowance", "津貼；零用錢；限額；折扣", "折扣"],
    ["unlucky", "不幸的", "unfortunate", "不幸的；倒楣的", "悲傷的"],
    ["fictional", "虛構的", "imaginary", "想像的；虛構的；假想的", "假想的"],
    ["fictional", "虛構的", "imaginative", "有想像力的；想像的；虛構的", "有想像力的"],
    ["entertaining", "有娛樂性；令人愉快的", "enjoyable", "可從中得到樂趣的；令人愉快的", "可從中得到樂趣的"],
    ["entertaining", "有娛樂性；令人愉快的", "agreeable", "隨和的；令人愉快的；同意的；合適的", "隨和的"],
    ["entertaining", "有娛樂性；令人愉快的", "delightful", "令人愉快的；可愛的", "可愛的"],
    ["frail", "虛弱的", "fragile", "易碎的；脆的；脆弱的", "易碎的"],
    ["frail", "虛弱的", "weak", "不牢固的；弱的；虛弱的；軟弱的；薄弱的；不擅長的；（茶等）淡的", "不擅長的"],
    ["occupied", "忙碌的", "busy", "忙碌的；熱鬧的；沒空的；使忙", "熱鬧的"],
    ["estimation", "評價；預算", "estimate", "估計；判斷；評價", "判斷"],
    ["annihilate", "殲滅", "eliminate", "除去；排除；剔除；消除", "排除"],
    ["annihilate", "殲滅", "eradicate", "連根拔除；剷除", "拔除"],
    ["annihilate", "殲滅", "elimination", "殲滅；淘汰", "淘汰"],
    ["demo", "試聽帶；示範（是 demonstration 的簡寫）", "demonstration", "示範；實證；示教；實物教授", "實證"],
    ["contender", "競爭者", "contestant", "競爭者；爭辯者", "爭辯者"],
    ["inadequate", "不適當的", "unsuitable", "不合適的", "不適合該工作"],
    ["basically", "基本上", "essentially", "本質上；基本上", "本質上"],
    ["adept", "熟練的", "skillful", "熟練的；巧妙的", "巧妙的"],
    ["adept", "熟練的", "proficient", "精通的", "熟悉的"],
    ["adept", "熟練的", "accomplished", "熟練（於某種才藝）的；有造詣的", "達成的"],
    ["thinker", "思想家", "philosopher", "哲學家；哲人；思想開創人；達觀的人", "達觀的人"],
    ["schoolwork", "課堂作業", "assignment", "分配；指派；賦值；功課；任務", "賦值"],
    ["pastor", "牧師", "minister", "（名詞）部長；牧師；公使；（另有動詞用法）服侍", "部長"],
    ["nervousness", "緊張", "tension", "緊張；不安；拉緊；張力", "張力"],
    ["unusual", "非凡的", "remarkable", "不平常的；值得注意的；顯著的", "顯著的"],
    ["nonetheless", "但是", "nevertheless", "然而；雖然如此", "然而"],
    ["nonetheless", "但是", "however", "然而；無論如何；究竟怎樣；可是", "無論如何"],
    ["misunderstanding", "誤會", "misunderstand", "誤解；誤會", "誤解"],
    ["annually", "每年", "yearly", "每年的；一年一度的；一年一次；每年", "一年一度的"],
    ["annually", "每年", "annual", "年刊；年報；每年的；一年一次的", "年刊"],
    ["unexpected", "意料不到的", "accidental", "意外的；偶然的；非主要的；附屬的", "附屬的"],
    ["advertising", "廣告", "publicity", "名聲；宣傳；公開場合；廣告", "名聲"],
    ["advertising", "廣告", "literature", "文學；文藝；著作；廣告", "文學"],
    ["observance", "遵守；慶祝", "observe", "覺察到；遵守；注意到；慶祝", "覺察到"],
    ["consistency", "一致", "consist", "組成；存在於；一致", "組成"],
    ["self-confidence", "自信", "assurance", "保證；把握；信心；保險", "保險"],
    ["broker", "經紀人；掮客", "agent", "代理商；政府代表；動原；媒介", "政府代表"],
    ["irregular", "不常的", "occasional", "偶然的；臨時的；特殊場合的", "特殊場合的"],
    ["prolific", "多產的", "productive", "能生產的；有生產價值的；多產的；產出性的；富有成效的", "富有成效的"],
    ["convincing", "使人信服的", "persuasive", "有說服力的；勸誘的；勸導性的", "勸誘的"],
    ["frugal", "節省的", "economical", "節儉的；經濟的；合算的；節約的", "合算的"],
    ["frugality", "節儉", "economy", "經濟；理財；節約；整體", "經濟"],
    ["info", "information 的縮寫：消息；資料", "information", "消息；知識；通知；情報", "知識"],
    ["satisfied", "滿足的", "contented", "感到滿足的", "不滿意的"],
    ["absolutely", "絕對地", "definitely", "絕對；非常", "非常"],
    ["continuous", "連續的；繼續的；連續不斷的", "continual", "持續不斷的；繼續的；連續的", "頻頻的"],
    ["brag", "吹牛", "boast", "吹牛；自誇；誇口說；自恃有", "自恃有"],
    ["repetitive", "（工作、動作等以乏味方式）重複的", "repeated", "重複的；屢次的", "屢次的"],
  ];

  it("anchors the U05 overlaps and the existing identical translations to their source pages", () => {
    const related = ["occupied", "busy", "estimation", "elimination", "eradicate", "annihilate", "lastly", "demo", "contender", "contestant", "unsuitable", "unbelievable"];
    expect(unit5.related.filter(r => related.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [43, "occupy", "occupied", "忙碌的"],
      [43, "occupy", "busy", "使忙於；忙碌的"],
      [44, "estimate", "estimation", "評價；預算"],
      [46, "eliminate", "elimination", "殲滅；淘汰"],
      [46, "eliminate", "eradicate", "連根拔除；剷除"],
      [46, "eliminate", "annihilate", "殲滅"],
      [47, "eventually", "lastly", "最後"],
      [48, "demonstration", "demo", "試聽帶；示範（是 demonstration 的簡寫）"],
      [49, "candidate", "contestant", "參與競賽者"],
      [49, "candidate", "contender", "競爭者"],
      [50, "inappropriate", "unsuitable", "不合適的"],
      [52, "incredible", "unbelievable", "難以置信的"],
    ]);
  });

  it("keeps the printed U07 word relationships and readings", () => {
    const parents = ["cooperate", "cooperation", "manual", "quarrel", "renew"];
    expect(unit7.headwords.filter(r => parents.includes(r.word))
      .map(r => [r.sourcePage, r.word, r.sourcePos, r.chapterMeaningsZh])).toEqual([
      [74, "cooperate", "vi.", "合作（與介詞 with 並用）"],
      [74, "cooperation", "n.", "合作"],
      [76, "manual", "n./adj.", "使用手冊；手工的；用手操作的"],
      [76, "quarrel", "vi./n.", "爭吵"],
      [77, "renew", "vt.", "更新"],
    ]);
    const terms = ["discontent", "dissatisfied", "collaborate", "collaboration", "handbook", "squabble", "renewal"];
    expect(unit7.related.filter(r => terms.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [68, "content", "discontent", "不滿意的"],
      [68, "content", "dissatisfied", "不滿意的"],
      [74, "cooperate", "collaborate", "合作"],
      [74, "cooperation", "collaboration", "合作"],
      [76, "manual", "handbook", "手冊；指南"],
      [77, "quarrel", "squabble", "爭吵；口角"],
      [77, "renew", "renewal", "更新"],
    ]);
  });

  it("checks the U06 related entries and the two printed readings of 決心", () => {
    const related = ["concentrated", "mainly", "co-worker", "proposition"];
    expect(unit6.related.filter(r => related.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [56, "intensive", "concentrated", "集中的"],
      [59, "largely", "mainly", "主要地"],
      [66, "colleague", "co-worker", "同事"],
      [66, "proposal", "proposition", "（尤指商業上的）提議／案"],
    ]);
    expect(unit6.headwords.filter(r => ["resolve", "determination"].includes(r.word))
      .map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [64, "resolve", "解決；下決心；決心（不可數）"],
      [64, "determination", "決心"],
    ]);
  });

  it("keeps the U04 printed synonym sets separate from the full dictionary labels", () => {
    const terms = ["basically", "fundamentally", "skillful", "adept", "proficient", "thinker", "schoolwork", "pastor"];
    expect(unit4.related.filter(r => terms.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [34, "essentially", "basically", "基本上"],
      [34, "essentially", "fundamentally", "基本上"],
      [34, "accomplished", "skillful", "熟練的"],
      [34, "accomplished", "adept", "熟練的"],
      [34, "accomplished", "proficient", "精通的"],
      [36, "philosopher", "thinker", "思想家"],
      [38, "assignment", "schoolwork", "課堂作業"],
      [42, "minister", "pastor", "牧師"],
    ]);
    const heads = ["essentially", "accomplished", "philosopher", "assign", "assignment", "minister"];
    expect(unit4.headwords.filter(r => heads.includes(r.word))
      .map(r => [r.word, r.chapterMeaningsZh])).toEqual([
      ["essentially", "本質上；基本上"],
      ["accomplished", "熟練（於某種才藝）的；有造詣的"],
      ["philosopher", "哲學家；哲人"],
      ["assign", "分配；指派"],
      ["assignment", "任命；派定的工作；指定作業或功課"],
      ["minister", "部長；牧師"],
    ]);
  });

  it("cannot form four options from the U04 skill adjectives and two unrelated labels", () => {
    const pool = [
      ["skillful", "熟練的；巧妙的"], ["adept", "熟練的"], ["proficient", "精通的"],
      ["accomplished", "熟練（於某種才藝）的；有造詣的"],
    ].map(([value, meaningZh]) => ({ ...word(value, value), meaningZh }));
    for (const target of pool) {
      const peers = pool.filter(r => r !== target);
      const preferred = peers.map(peer => relation(target.word, peer.word));
      expect(buildChoiceQuestion(target, [...peers, word("A", "safe"), word("B", "quick")], preferred)).toBeNull();
    }
  });

  it("checks the printed U03 related terms separately from the dictionary labels", () => {
    const related = ["nervousness", "unusual", "nonetheless", "however", "misunderstanding", "annually", "yearly", "unexpected"];
    expect(unit3.related.filter(r => related.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [24, "tension", "nervousness", "緊張"],
      [27, "remarkable", "unusual", "非凡的"],
      [28, "nevertheless", "nonetheless", "但是"],
      [28, "nevertheless", "however", "然而"],
      [28, "misunderstand", "misunderstanding", "誤會"],
      [28, "annual", "annually", "每年"],
      [28, "annual", "yearly", "一年一度的；每年"],
      [31, "accidental", "unexpected", "意料不到的"],
    ]);
    const heads = ["tension", "remarkable", "nevertheless", "misunderstand", "annual", "accidental"];
    expect(unit3.headwords.filter(r => heads.includes(r.word))
      .map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [24, "tension", "緊張"],
      [27, "remarkable", "了不起的；非凡的"],
      [28, "nevertheless", "然而"],
      [28, "misunderstand", "誤會；誤解"],
      [28, "annual", "每年的；年度的；一年的"],
      [31, "accidental", "意外的；突發的"],
    ]);
  });

  it("traces the U02 related entries without replacing narrower textbook readings with dictionary labels", () => {
    const related = ["observance", "advertising", "consistency", "self-confidence", "broker", "irregular"];
    expect(unit2.related.filter(r => related.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [11, "observation", "observance", "遵守；慶祝"],
      [15, "publicity", "advertising", "廣告"],
      [16, "consistent", "consistency", "一致"],
      [17, "assurance", "self-confidence", "自信"],
      [18, "agent", "broker", "經紀人；掮客"],
      [21, "occasional", "irregular", "不常的"],
    ]);
    expect(unit2.related.find(r => r.word === "observe")).toMatchObject({
      sourcePage: 11, parentWord: "observation", chapterMeaningsZh: "觀察；遵守",
    });
    const headwords = ["publicity", "literature", "consist", "assurance", "agent", "occasional"];
    expect(unit2.headwords.filter(r => headwords.includes(r.word))
      .map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [15, "publicity", "名氣；（公眾的）關注；宣傳"],
      [15, "literature", "文學（不可數）；文獻"],
      [16, "consist", "由……組成（與介詞 of 並用）；在於……（與介詞 in 並用）"],
      [17, "assurance", "保證；自信；把握；胸有成竹"],
      [18, "agent", "代理商；經紀人"],
      [21, "occasional", "偶爾的"],
    ]);
  });

  it("anchors U01 overlaps to the printed related entries, including the abbreviation", () => {
    const pairs = ["info", "frugality", "frugal", "prolific", "convincing"];
    expect(unit1.related.filter(r => pairs.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [1, "information", "info", "information 的縮寫：消息；資料"],
      [2, "economy", "frugality", "節儉"],
      [2, "economical", "frugal", "節省的"],
      [8, "productive", "prolific", "多產的"],
      [9, "persuasive", "convincing", "使人信服的"],
    ]);
  });

  it("retains the related U07 adjective and its separate headword synonym", () => {
    expect(unit7.related.find(r => r.word === "satisfied")).toMatchObject({
      sourcePage: 67, parentWord: "content", sourcePos: "adj.", chapterMeaningsZh: "滿足的",
    });
    expect(unit7.headwords.find(r => r.word === "contented")).toMatchObject({
      sourcePage: 68, sourcePos: "adj.", chapterMeaningsZh: "感到滿足的",
    });
    expect(unit7.related.find(r => r.word === "dissatisfied")).toMatchObject({
      sourcePage: 68, parentWord: "content", sourcePos: "adj.", chapterMeaningsZh: "不滿意的",
    });
  });

  it("retains the shared U14 translation and the two U16 entries", () => {
    for (const word of ["brag", "boast"]) {
      expect(unit14.related.find(r => r.word === word && r.parentWord === "exaggerate"))
        .toMatchObject({ sourcePage: 150, sourcePos: "vi.", chapterMeaningsZh: "吹牛" });
    }
    expect(unit16.headwords.find(r => r.word === "boast")).toMatchObject({
      sourcePage: 178, chapterMeaningsZh: "自誇；以擁有……而自豪；引以為榮的事物",
    });
    expect(unit16.headwords.find(r => r.word === "brag")).toMatchObject({
      sourcePage: 179, chapterMeaningsZh: "自誇；吹噓；吹噓說",
    });
  });

  it("retains the narrower repetitive reading alongside repeated on U15 p. 166", () => {
    expect(unit15.headwords.filter(r => ["repetitive", "repeated"].includes(r.word))
      .map(r => [r.word, r.sourcePage, r.sourcePos, r.chapterMeaningsZh])).toEqual([
      ["repetitive", 166, "adj.", "（工作、動作等以乏味方式）重複的"],
      ["repeated", 166, "adj.", "重複的；屢次的"],
    ]);
  });

  it("keeps the U08 source readings and both adviser spellings", () => {
    const parents = ["prominent", "incident", "precisely", "definitely", "consultant", "isolated", "welfare"];
    expect(unit8.headwords.filter(r => parents.includes(r.word))
      .map(r => [r.sourcePage, r.word, r.sourcePos, r.chapterMeaningsZh])).toEqual([
      [79, "prominent", "adj.", "重要的；顯著的；突出的"],
      [80, "incident", "n.", "事件"],
      [80, "precisely", "adv.", "精確地"],
      [85, "definitely", "adv.", "絕對；非常"],
      [87, "consultant", "n.", "顧問（與介詞 to 並用）"],
      [89, "isolated", "adj.", "隔絕的；孤立的"],
      [89, "welfare", "n.", "幸福；福利"],
    ]);
    const related = ["eminent", "incidental", "exactly", "certainly", "advisor", "adviser", "secluded", "well-being"];
    expect(unit8.related.filter(r => related.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [79, "prominent", "eminent", "重要的；有影響力的"],
      [80, "incident", "incidental", "附帶的"],
      [80, "precisely", "exactly", "精準地；正好地"],
      [85, "definitely", "certainly", "必定地"],
      [87, "consultant", "advisor", "顧問"],
      [87, "consultant", "adviser", "顧問（advisor 的另一拼法）"],
      [89, "isolated", "secluded", "與世隔絕的"],
      [89, "welfare", "well-being", "福祉"],
    ]);
  });

  it("preserves the U13 source readings and printed variants behind the quiz choices", () => {
    const terms = new Set([
      "humanity", "loyalty", "evaluate", "evaluation", "exhausting", "mysterious",
      "earphone", "lifeguard", "human", "humane", "humanitarian", "human being",
      "mankind", "depressed", "sadness", "faithfulness", "assess", "appraise",
      "assessment", "appraisal", "tiring", "grueling", "tiredness", "fatigue",
      "mystical", "mystic", "mythical", "err", "headphones", "chitchat",
      "lifesaver",
    ]);
    const readings = [...unit13.headwords, ...unit13.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [138, "humanity", "人類（總稱，不可數）；仁愛；慈悲"],
      [140, "loyalty", "忠誠；忠實"],
      [142, "evaluate", "評估"],
      [143, "evaluation", "評估"],
      [144, "exhausting", "使人耗費精力的"],
      [145, "mysterious", "神祕的"],
      [147, "earphone", "（塞在耳朵內的）耳機（之一）"],
      [148, "lifeguard", "救生員"],
      [139, "human", "人類；人類的；人性的"],
      [139, "humane", "人道的"],
      [139, "humanitarian", "人道的；人道主義者"],
      [139, "human being", "人類"],
      [139, "mankind", "人類"],
      [139, "depressed", "感到沮喪的"],
      [139, "sadness", "悲傷"],
      [140, "faithfulness", "忠誠"],
      [142, "assess", "評估"],
      [142, "appraise", "評估"],
      [143, "assessment", "評估"],
      [143, "appraisal", "評估"],
      [144, "tiring", "累人的"],
      [144, "grueling", "使人耗費精力的"],
      [144, "tiredness", "疲勞"],
      [144, "fatigue", "疲勞"],
      [145, "mystical", "神祕的"],
      [145, "mystic", "神祕的"],
      [145, "mythical", "神話的；虛構的"],
      [146, "err", "犯錯"],
      [147, "headphones", "（掛在頭上的）耳機（恆用複數）"],
      [147, "chitchat", "閒聊"],
      [148, "lifesaver", "救生員"],
    ]);
  });

  it("preserves the U14 source readings behind the quiz choices", () => {
    const terms = new Set([
      "exaggerate", "clarify", "mercy", "barrier", "obstacle", "fantasy",
      "limited", "overstate", "clarification", "explain", "kindness", "heartless",
      "hindrance", "fantasize", "maid of honor", "bridesmaid",
    ]);
    const readings = [...unit14.headwords, ...unit14.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [150, "exaggerate", "誇張；誇大"],
      [150, "clarify", "澄清；說明"],
      [152, "mercy", "仁慈"],
      [157, "barrier", "障礙（物）"],
      [157, "obstacle", "障礙"],
      [158, "fantasy", "幻想"],
      [149, "limited", "有限的"],
      [150, "overstate", "過於誇大"],
      [150, "clarification", "澄清；說明"],
      [150, "explain", "說明"],
      [152, "kindness", "仁慈"],
      [152, "heartless", "無情的"],
      [157, "obstacle", "障礙"],
      [157, "hindrance", "障礙"],
      [157, "barrier", "障礙"],
      [157, "fantasize", "幻想"],
      [159, "maid of honor", "（首席）伴娘"],
      [159, "bridesmaid", "伴娘"],
    ]);
  });

  it("separates the two shared senses of adopt and adoption", () => {
    const using = { ...word("I", "introduce"), meaningZh: "介紹；引入；採用；輸入" };
    const family = { ...word("F", "affiliate"), meaningZh: "使緊密聯繫；使附屬；接納；收養" };
    for (const target of [
      { ...word("A", "adopt"), meaningZh: "採用；正式通過；收養；接受" },
      { ...word("B", "adoption"), meaningZh: "採用；採納；收養" },
    ]) {
      expect(pickDistractors(target, [using, family])).toEqual([]);
      for (const peer of [using, family]) expect(pickDistractors(peer, [target])).toEqual([]);
    }
    expect(pickDistractors(using, [family])).toEqual([family]);
    expect(pickDistractors(family, [using])).toEqual([using]);
  });

  it("preserves the U15 source readings behind the quiz choices", () => {
    const terms = new Set([
      "restless", "revise", "revision", "adopt", "unlimited", "boundless",
      "infinite", "limitless", "restlessly", "edgy", "correct", "modify",
      "amend", "correction", "modification", "amendment", "triumphant", "adoption",
      "rewarding",
    ]);
    const readings = [...unit15.headwords, ...unit15.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [162, "restless", "坐不住的；坐立不安的；得不到休息的"],
      [164, "revise", "修正"],
      [164, "revision", "修訂；修正"],
      [167, "adopt", "採用；採納；收養"],
      [162, "unlimited", "無限制的"],
      [162, "boundless", "無窮的"],
      [162, "infinite", "無限的"],
      [162, "limitless", "無限制的"],
      [162, "restlessly", "不安地；不停地"],
      [162, "edgy", "坐立不安的；急躁的"],
      [164, "correct", "改正"],
      [164, "modify", "修改"],
      [164, "amend", "修正"],
      [164, "correction", "改正"],
      [164, "modification", "修改"],
      [164, "amendment", "修正"],
      [166, "triumphant", "勝利的"],
      [167, "adoption", "採用；採納；收養"],
      [169, "rewarding", "有報酬的；值得的"],
    ]);
  });

  it("preserves the U16 source readings behind the quiz choices", () => {
    const terms = new Set([
      "classify", "classification", "collapse", "strive", "artificial", "elastic",
      "categorize", "categorization", "fall down", "man-made", "perspiration", "penalize",
      "punishment", "a rubber band", "attractive", "charming", "charismatic",
    ]);
    const readings = [...unit16.headwords, ...unit16.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [173, "classify", "分類；歸類"],
      [173, "classification", "分類（不可數）；類別（可數）"],
      [174, "collapse", "崩塌"],
      [175, "strive", "力爭；奮鬥"],
      [175, "artificial", "人造的；虛偽的；不真誠的"],
      [178, "elastic", "有彈性的；橡皮筋（可數）；鬆緊帶（不可數）"],
      [173, "categorize", "分類"],
      [173, "categorization", "分類"],
      [174, "fall down", "倒塌"],
      [175, "man-made", "人造的"],
      [175, "perspiration", "流汗；努力"],
      [177, "penalize", "懲罰"],
      [177, "punishment", "處罰"],
      [178, "a rubber band", "橡皮筋"],
      [179, "attractive", "迷人的"],
      [179, "charming", "迷人的"],
      [179, "charismatic", "有魅力的"],
    ]);
  });

  it("preserves the U21 source readings behind the quiz choices", () => {
    const terms = new Set([
      "wreck", "courtesy", "coarse", "wreckage", "awkward", "politeness",
      "thorny", "wording", "burglary", "vulgar", "intuitive",
    ]);
    const readings = [...unit21.headwords, ...unit21.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [225, "wreck", "毀壞；船難；失事的船隻／汽車／飛機（的殘骸）；車禍（事故）"],
      [231, "courtesy", "禮貌"],
      [233, "coarse", "粗劣的；粗鄙的"],
      [225, "wreckage", "殘骸"],
      [227, "awkward", "笨拙的"],
      [231, "politeness", "禮貌"],
      [231, "thorny", "棘手的"],
      [232, "wording", "措詞"],
      [233, "burglary", "盜竊"],
      [233, "vulgar", "粗俗的；下流的"],
      [233, "intuitive", "直覺的"],
    ]);
  });

  it("preserves the U22 source readings behind the quiz choices", () => {
    const terms = new Set([
      "diligent", "disgust", "disgusting", "stingy", "helicopter", "aquarium",
      "homeland", "digit", "industrious", "assiduous", "hardworking", "sicken",
      "sickening", "miserly", "chopper", "copter", "whirlybird", "fishbowl",
      "motherland", "fatherland",
    ]);
    const readings = [...unit22.headwords, ...unit22.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [236, "diligent", "勤勉的"],
      [236, "disgust", "厭惡；使人厭惡；使人噁心"],
      [237, "disgusting", "令人厭惡的（修飾事物）"],
      [239, "stingy", "小器的"],
      [241, "helicopter", "直昇機"],
      [244, "aquarium", "水族館；水族箱"],
      [244, "homeland", "祖國；故鄉"],
      [236, "digit", "（從 0 到 9 的任何一個）數字"],
      [236, "industrious", "勤勞的"],
      [236, "assiduous", "勤奮的"],
      [236, "hardworking", "努力的"],
      [236, "sicken", "使噁心；使厭惡"],
      [237, "sickening", "令人作嘔的"],
      [239, "miserly", "吝嗇的"],
      [241, "chopper", "直昇機（非正式說法）"],
      [241, "copter", "直昇機"],
      [241, "whirlybird", "直昇機"],
      [244, "fishbowl", "（小型如碗狀的）魚缸"],
      [244, "motherland", "祖國"],
      [244, "fatherland", "祖國"],
    ]);
  });

  it("preserves the U23 source readings behind the quiz choices", () => {
    const terms = new Set([
      "cunning", "stripe", "miner", "canoe", "hive", "binoculars",
      "cruiser", "sly", "crafty", "foxy", "streak", "mineworker",
      "kayak", "beehive",
    ]);
    const readings = [...unit23.headwords, ...unit23.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [251, "cunning", "狡猾的；狡猾；機靈"],
      [254, "stripe", "條紋"],
      [255, "miner", "礦工"],
      [256, "canoe", "獨木舟"],
      [256, "hive", "蜂巢"],
      [247, "binoculars", "雙筒望遠鏡（恆用複數）"],
      [250, "cruiser", "遊艇"],
      [251, "sly", "狡猾的"],
      [251, "crafty", "奸詐的"],
      [251, "foxy", "狡猾的"],
      [254, "streak", "條紋；痕"],
      [255, "mineworker", "礦工"],
      [256, "kayak", "（愛斯基摩人用的）獨木舟"],
      [256, "beehive", "蜂巢"],
    ]);
  });

  it("preserves the U24 source readings behind the quiz choices", () => {
    const terms = new Set([
      "needy", "offensive", "murderer", "pest", "nutritious", "unlawful",
      "illegal", "poor", "destitute", "distasteful", "killer", "remorse",
      "nuisance", "nourishing",
    ]);
    const readings = [...unit24.headwords, ...unit24.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [261, "needy", "非常貧窮的；極需大量關懷的"],
      [262, "offensive", "冒犯的；無禮的；攻擊性的；進攻"],
      [265, "murderer", "凶手"],
      [266, "pest", "害蟲；討厭鬼"],
      [266, "nutritious", "營養的"],
      [259, "unlawful", "不合法的"],
      [259, "illegal", "非法的"],
      [261, "poor", "貧窮的"],
      [261, "destitute", "貧困的"],
      [262, "distasteful", "使人不愉快的"],
      [265, "killer", "殺手"],
      [265, "remorse", "懊悔；自責"],
      [266, "nuisance", "令人討厭的人或事物"],
      [266, "nourishing", "營養的"],
    ]);
  });

  it("keeps both readings of the shared adjectives tied to their printed pages", () => {
    const focus = new Set(["devoted", "true", "loyal", "faithful", "virtuous", "noble"]);
    const rows = [unit4, unit9, unit12, unit13].flatMap(u => [...u.headwords, ...u.related]);
    expect(rows.filter(r => focus.has(r.word)).map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [33, "devoted", "忠實的"],
      [33, "faithful", "忠實的"],
      [33, "loyal", "忠誠的"],
      [97, "virtuous", "有品德的；清高的"],
      [135, "noble", "高貴的；貴族的"],
      [135, "virtuous", "道德高尚的"],
      [140, "loyal", "忠誠的；忠實的"],
      [140, "faithful", "忠實的；守信的"],
      [140, "devoted", "忠誠的"],
      [140, "true", "忠誠的"],
    ]);
  });

  it("keeps loyal and devoted apart without extending loyalty to reliability or virtue to rank", () => {
    const devoted = { ...word("D", "devoted"), meaningZh: "忠實的" };
    const loyal = { ...word("L", "loyal"), meaningZh: "忠誠的；忠實的；忠貞的" };
    const dependable = { ...word("R", "dependable"), meaningZh: "可靠的；穩定的" };
    const virtuous = { ...word("V", "virtuous"), meaningZh: "有品德的；清高的" };
    const aristocratic = { ...word("A", "aristocratic"), meaningZh: "貴族的" };
    for (const [target, peer] of [[devoted, loyal], [loyal, devoted]]) {
      expect(pickDistractors(target, [peer, dependable])).toEqual([dependable]);
      expect(pickExamDistractors(target, [peer, dependable], [relation(target.word, peer.word)])).toEqual([dependable]);
    }
    expect(pickDistractors(virtuous, [aristocratic])).toEqual([aristocratic]);
    expect(pickDistractors(aristocratic, [virtuous])).toEqual([virtuous]);
  });

  it("keeps distinct actions eligible despite shared Chinese characters in U19 labels", () => {
    const sledge = { ...word("S", "sledge"), meaningZh: "雪橇" };
    const ski = { ...word("K", "ski"), meaningZh: "滑雪橇；滑雪" };
    const misleading = { ...word("M", "misleading"), meaningZh: "誤導人的" };
    const mislead = { ...word("V", "mislead"), meaningZh: "誤導" };
    for (const [a, b] of [[sledge, ski], [misleading, mislead]]) {
      expect(pickDistractors(a, [b])).toEqual([b]);
      expect(pickDistractors(b, [a])).toEqual([a]);
    }
  });

  it("preserves both printed U05 preposition readings on page 53", () => {
    const printed = [...unit5.headwords, ...unit5.related].filter(r => r.word === "despite" || r.word === "notwithstanding");
    expect(printed.map(r => [r.sourcePage, r.word, r.sourcePos, r.chapterMeaningsZh])).toEqual([
      [53, "despite", "prep.", "儘管"],
      [53, "notwithstanding", "prep.", "儘管"],
    ]);
  });

  it("does not offer although for notwithstanding even with priority, or as a second ambiguous alternative", () => {
    const a = { ...word("N", "notwithstanding"), meaningZh: "儘管" };
    const b = { ...word("A", "although"), meaningZh: "雖然；儘管" };
    const safe = word("S", "tenant");
    for (const [target, peer] of [[a, b], [b, a]]) {
      expect(pickDistractors(target, [peer])).toEqual([]);
      expect(pickExamDistractors(target, [peer, safe], [relation(target.word, peer.word)])).toEqual([safe]);
      const preferred = [relation(safe.word, target.word), relation(safe.word, peer.word)];
      expect(pickExamDistractors(safe, [target, peer], preferred)).toEqual([target]);
    }
  });

  it("keeps the polite sense tied to the printed U12 plural", () => {
    expect(unit12.related.find(r => r.word === "kind")).toMatchObject({
      sourcePage: 131, parentWord: "gracious", sourcePos: "adj.", chapterMeaningsZh: "仁慈的",
    });
    expect(unit12.related.filter(r => r.word === "manners")).toMatchObject([{
      sourcePage: 131, parentWord: "graceful", sourcePos: "n.", chapterMeaningsZh: "禮貌（恆用複數）",
    }]);
  });

  it("keeps the U12 textbook readings distinct from overlapping dictionary labels", () => {
    const terms = new Set([
      "anxiety", "recovery", "reputation", "withdraw", "gratitude", "gracious", "accuracy", "tremble", "noble",
      "apprehension", "recuperation", "repute", "withdrawal", "monumental", "gratefulness", "thankfulness",
      "appreciation", "amicable", "premature", "immature", "exactness", "enduring", "endurable", "aristocratic",
    ]);
    const readings = [...unit12.headwords, ...unit12.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [123, "anxiety", "焦慮"],
      [126, "recovery", "找回；痊癒；復元"],
      [127, "reputation", "名譽；名聲"],
      [127, "withdraw", "提（款）；退出；撤退"],
      [130, "gratitude", "感激"],
      [131, "gracious", "親切的；仁慈的；富裕的"],
      [133, "accuracy", "準確性"],
      [134, "tremble", "顫抖"],
      [135, "noble", "高貴的；貴族的"],
      [123, "apprehension", "憂慮"],
      [126, "recuperation", "復元"],
      [127, "repute", "名譽（不可數）"],
      [127, "withdrawal", "提款；撤退；收回"],
      [128, "monumental", "巨大的"],
      [130, "gratefulness", "感激"],
      [130, "thankfulness", "感謝"],
      [130, "appreciation", "感激"],
      [131, "amicable", "親切的"],
      [132, "premature", "早熟的"],
      [132, "immature", "不成熟的"],
      [133, "exactness", "準確"],
      [134, "enduring", "持久的；永久的"],
      [134, "endurable", "可忍受的"],
      [135, "aristocratic", "貴族的"],
    ]);
  });

  it("keeps the U11 British allowance variant and the distinct textbook readings", () => {
    const terms = new Set([
      "allowance", "pocket money", "fortunately", "luckily", "unfortunate", "unlucky",
      "fictional", "entertaining", "fragile", "frail",
    ]);
    const readings = [...unit11.headwords, ...unit11.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [115, "allowance", "零用錢（美，＝pocket money［英］）；顧慮"],
      [116, "fortunately", "幸運地"],
      [116, "unfortunate", "不幸的；倒楣的"],
      [121, "fragile", "脆弱的"],
      [115, "pocket money", "零用錢（英）"],
      [116, "luckily", "幸運地"],
      [116, "unlucky", "不幸的"],
      [120, "fictional", "虛構的"],
      [120, "entertaining", "有娛樂性；令人愉快的"],
      [121, "frail", "虛弱的"],
    ]);
  });

  it("keeps U10 textbook readings separate from the full dictionary labels", () => {
    const terms = new Set([
      "demerit", "differently", "disturbing", "troubling", "worrying", "predict", "prediction", "foretell",
      "implementation", "enforce", "enforcement", "epoch", "era", "dependant", "dependent", "reasoning",
      "logic", "unreasonable", "admittance", "admission",
    ]);
    const readings = [...unit10.headwords, ...unit10.related].filter(r => terms.has(r.word));
    expect(readings.map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [103, "disturbing", "令人不安的"],
      [104, "predict", "預測"],
      [104, "prediction", "預測"],
      [106, "enforce", "實施；執行"],
      [106, "enforcement", "實施；執行"],
      [106, "era", "年代；時代"],
      [107, "dependent", "依賴的（與介詞 on 並用）；扶養親屬；眷屬"],
      [108, "logic", "邏輯學；邏輯（性）"],
      [108, "admission", "入會；入場費；承認；供認"],
      [101, "demerit", "缺點"],
      [102, "differently", "不同地"],
      [103, "troubling", "令人煩惱的"],
      [103, "worrying", "令人擔憂的"],
      [104, "foretell", "預言"],
      [106, "implementation", "實施；執行"],
      [106, "epoch", "時代"],
      [107, "dependant", "扶養親屬；眷屬（英式拼法）"],
      [108, "reasoning", "推理"],
      [108, "unreasonable", "不講理的"],
      [109, "admittance", "（常指實際或實體的）進入（非抽象的進入）"],
    ]);
  });

  it("keeps the source readings for the U09 related choices", () => {
    const heads = ["continuously", "witness", "dominate", "permanent", "fort", "primitive"];
    expect(unit9.headwords.filter(r => heads.includes(r.word))
      .map(r => [r.sourcePage, r.word, r.chapterMeaningsZh])).toEqual([
      [91, "continuously", "持續不斷地"],
      [94, "witness", "證人；目擊"],
      [95, "dominate", "統治；支配；（山脈或建築物）俯瞰"],
      [97, "permanent", "永恆的；常設的"],
      [98, "fort", "要塞"],
      [99, "primitive", "原始的"],
    ]);
    const related = [
      "endless", "ceaseless", "endlessly", "ceaselessly", "eyewitness", "bossy", "domineering",
      "domination", "perpetual", "fortress", "primeval",
    ];
    expect(unit9.related.filter(r => related.includes(r.word))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [91, "continuous", "endless", "不停的"],
      [91, "continuous", "ceaseless", "不停的"],
      [91, "continuously", "endlessly", "不停地"],
      [91, "continuously", "ceaselessly", "不停地"],
      [95, "witness", "eyewitness", "目擊者"],
      [95, "dominant", "bossy", "跋扈的；頤指氣使的"],
      [95, "dominant", "domineering", "跋扈的"],
      [95, "dominate", "domination", "統治；支配"],
      [97, "permanent", "endless", "無盡的"],
      [97, "permanent", "perpetual", "永遠的"],
      [98, "fort", "fortress", "要塞"],
      [99, "primitive", "primeval", "原始的"],
    ]);
  });

  it("keeps the U08 adverb labels distinct from the broader U12 textbook gloss", () => {
    expect(unit8.headwords.find(r => r.word === "definitely")).toMatchObject({
      sourcePage: 85, sourcePos: "adv.", chapterMeaningsZh: "絕對；非常",
    });
    expect(unit8.related.find(r => r.word === "absolutely")).toMatchObject({
      sourcePage: 85, parentWord: "definitely", sourcePos: "adv.", chapterMeaningsZh: "絕對地",
    });
    expect(unit12.headwords.find(r => r.word === "absolutely")).toMatchObject({
      sourcePage: 127, sourcePos: "adv.", chapterMeaningsZh: "絕對地；完全地",
    });
  });

  it("keeps the U09 interruption distinction in the textbook readings", () => {
    expect(unit9.headwords.filter(r => ["continuous", "continual"].includes(r.word))
      .map(r => [r.word, r.sourcePage, r.sourcePos, r.chapterMeaningsZh])).toEqual([
      ["continuous", 91, "adj.", "連續的（一直不中斷的）"],
      ["continual", 91, "adj.", "持續的（偶有間歇的）；頻頻的；連續的"],
    ]);
  });

  it("distinguishes the printed related adjectives from the full dictionary labels", () => {
    expect(unit10.related.filter(r => ["complicated", "dependable"].includes(r.parentWord))
      .map(r => [r.sourcePage, r.parentWord, r.word, r.chapterMeaningsZh])).toEqual([
      [106, "complicated", "complex", "複雜的"],
      [107, "dependable", "reliable", "可依賴的"],
    ]);
  });

  it.each(pairs)("keeps %s (%s) apart from %s (%s) in both directions", (a, first, b, second, otherLabel) => {
    const left = { ...word("L", a), meaningZh: first };
    const right = { ...word("R", b), meaningZh: second };
    const others = [word("A", "candidate"), word("B", "bond"), word("C", "revolution")];
    for (const [target, peer] of [[left, right], [right, left]]) {
      const preferred = [relation(target.word, peer.word)];
      const short = [peer, ...others.slice(0, 2)];
      expect(buildChoiceQuestion(target, short)).toBeNull();
      expect(buildChoiceQuestion(target, short, preferred)).toBeNull();
      expect(pickExamDistractors(target, [peer, ...others], preferred)).toEqual(expect.arrayContaining(others));
      const extra = word("X", "exam");
      const chosen = pickExamDistractors(extra, [target, peer, ...others], [
        relation(extra.word, target.word), relation(extra.word, peer.word),
      ]);
      expect(chosen[0]).toBe(target);
      expect(chosen).not.toContain(peer);
    }
    expect(left.meaningZh).toBe(first);
    expect(right.meaningZh).toBe(second);
    const other = { ...right, meaningZh: otherLabel };
    expect(pickDistractors(left, [other])).toEqual([other]);
  });

  it("links annoying to poisonous without joining the toxic or troublesome groups", () => {
    const annoying = { ...word("A", "annoying"), meaningZh: "討厭的；煩人的" };
    const toxic = { ...word("T", "toxic"), meaningZh: "有毒的；中毒的；毒物的" };
    const noxious = { ...word("N", "noxious"), meaningZh: "有害的；有毒的" };
    const disgusting = { ...word("D", "disgusting"), meaningZh: "令人厭惡的（修飾事物）" };
    for (const peer of [toxic, noxious, disgusting]) {
      expect(pickDistractors(annoying, [peer])).toEqual([peer]);
      expect(pickDistractors(peer, [annoying])).toEqual([annoying]);
    }
  });

  it("links merely only to the full scarcely label, not to barely or hardly", () => {
    const merely = { ...word("M", "merely"), meaningZh: "僅僅" };
    const barely = { ...word("B", "barely"), meaningZh: "幾乎不" };
    const hardly = { ...word("H", "hardly"), meaningZh: "剛剛；幾乎不；勉強是" };
    expect(pickDistractors(merely, [barely])).toEqual([barely]);
    expect(pickDistractors(merely, [hardly])).toEqual([hardly]);
    expect(pickDistractors(barely, [merely])).toEqual([merely]);
    expect(pickDistractors(hardly, [merely])).toEqual([merely]);
  });
});

describe("distinct quiz options", () => {
  it("excludes shared spellings in either direction even without exam relations", () => {
    const single = word("W001062", "backward");
    const combined = { ...word("W001063", "backward/backwards"), wordVariants: ["backward", "backwards"] };
    const safe = word("S", "safe", "LV6");
    for (const target of [single, combined]) {
      expect(pickDistractors(target, [single, combined, safe])).toEqual([safe]);
    }
  });

  it("rejects a collision with an earlier choice in the same tier, then fills from later tiers", () => {
    const target = word("T", "target");
    const a = { ...word("A", "alpha"), wordVariants: ["shared"] };
    const b = { ...word("B", "beta"), wordVariants: ["ＳＨＡＲＥＤ"] };
    const c = word("C", "gamma", "LV4");
    const d = word("D", "delta", "LV6");
    const choices = pickDistractors(target, [a, b, c, d]);
    expect([a, b]).toContain(choices[0]);
    expect(choices.slice(1)).toEqual([c, d]);
  });

  it("rejects blank or equivalent labels and repeated IDs for both pickers", () => {
    const target = { ...word("T", "target"), meaningZh: "向前" };
    const invalid = [
      word("T", "renamed"), word("A", "ＴＡＲＧＥＴ"), word("B", "\u200b"),
      { ...word("C", "blank"), meaningZh: "\u200d " },
      { ...word("D", "same"), meaningZh: " 向\u200b前 " },
    ];
    const safe = word("S", "safe");
    const pool = [...invalid, safe];
    expect(pickDistractors(target, pool)).toEqual([safe]);
    expect(pickExamDistractors(target, pool, invalid.map(w => relation("target", w.word)))).toEqual([safe]);
  });

  it("keeps the original curated label while excluding an equivalent fallback", () => {
    const target = word("T", "target");
    const a = { ...word("A", "alpha", "LV6"), meaningZh: " 甲　乙 " };
    const b = { ...word("B", "beta"), meaningZh: "甲  乙" };
    const safe = word("S", "safe");
    const result = pickExamDistractors(target, [a, b, safe], [relation("target", "alpha")]);
    expect(result).toEqual([a, safe]);
    expect(result[0].meaningZh).toBe(" 甲　乙 ");
  });
});

describe("pickExamDistractors", () => {
  it("puts curated exam distractors first", () => {
    const words = [word("W1", "credit"), word("W2", "reward"), word("W3", "quote"), word("W4", "define"), word("W5", "garden")];
    const picked = pickExamDistractors(words[0], words, [relation("credit", "reward"), relation("credit", "quote"), relation("credit", "define")]);
    expect(picked.map((item) => item.word)).toEqual(["reward", "quote", "define"]);
  });

  it("fills incomplete curated sets without duplicates", () => {
    const words = [word("W1", "credit"), word("W2", "reward"), word("W3", "quote"), word("W4", "define"), word("W5", "garden")];
    const picked = pickExamDistractors(words[0], words, [relation("credit", "reward")]);
    expect(picked).toHaveLength(3);
    expect(picked[0].word).toBe("reward");
    expect(new Set(picked.map((item) => item.word)).size).toBe(3);
  });
  it("rejects blank and repeated visible meanings across curated and fallback options", () => {
    const target = { ...word("W1", "target"), meaningZh: "甲" };
    const a = { ...word("W2", "alpha"), meaningZh: "乙" };
    const duplicate = { ...word("W3", "duplicate"), meaningZh: " 乙 " };
    const same = { ...word("W4", "same"), meaningZh: "甲" };
    const blank = { ...word("W5", "blank"), meaningZh: "  " };
    const missing = { ...word("W8", "missing"), meaningZh: null };
    const b = { ...word("W6", "beta"), meaningZh: "丙" };
    const c = { ...word("W7", "gamma"), meaningZh: "丁" };
    const picked = pickExamDistractors(target, [target, a, duplicate, same, blank, missing, b, c], [
      relation("target", "same"), relation("target", "blank"), relation("target", "missing"),
      relation("target", "alpha"), relation("target", "duplicate"),
    ]);
    expect(picked[0]).toBe(a);
    expect(new Set(picked.map((item) => item.meaningZh?.trim()))).toEqual(new Set(["乙", "丙", "丁"]));
    expect(picked).toHaveLength(3);
  });

  it("filters alias collisions before drawing a fallback", () => {
    const target = word("W1", "target");
    const a = { ...word("W2", "alpha"), wordVariants: ["alpha", "alias1", "alias2"] };
    const words = [target, a, word("W3", "alias1"), word("W4", "alias2"),
      word("W5", "gamma"), word("W6", "delta")];
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999999);
    try {
      expect(pickExamDistractors(target, words, [relation("target", "alpha")]).map((item) => item.word))
        .toEqual(["alpha", "gamma", "delta"]);
    } finally {
      random.mockRestore();
    }
  });

  it("rejects an option whose alias overlaps a previously picked or target form", () => {
    // Keep the relation source unique so this test isolates candidate alias collisions.
    const target = { ...word("W1", "target"), wordVariants: ["target", "target-unique"] };
    const a = { ...word("W2", "alpha"), wordVariants: ["alpha", "shared"] };
    const b = { ...word("W3", "beta"), wordVariants: ["beta", "shared"] };
    const wrong = { ...word("W4", "wrong"), wordVariants: ["wrong", "target"] };
    const c = word("W5", "gamma");
    const d = word("W6", "delta");
    const picked = pickExamDistractors(target, [target, a, b, wrong, c, d], [
      relation("target-unique", "wrong"), relation("target-unique", "alpha"), relation("target-unique", "beta"),
    ]);
    expect(picked[0]).toBe(a);
    expect(new Set(picked.map((item) => item.word))).toEqual(new Set(["alpha", "gamma", "delta"]));
    expect(picked).toHaveLength(3);
  });

  it("rejects null meanings in fallback even when the target meaning is null", () => {
    const target = { ...word("W1", "target"), meaningZh: null };
    const missing = { ...word("W2", "missing"), meaningZh: null };
    const valid = word("W3", "valid");
    expect(pickExamDistractors(target, [target, missing, valid], [])).toEqual([valid]);
    expect(pickExamDistractors(target, [target, missing], [relation("target", "missing")])).toEqual([]);
  });

  it("returns no items for zero slots and does not fill a genuine shortage with duplicates", () => {
    const target = word("W1", "target");
    const a = word("W2", "alpha");
    const duplicate = { ...word("W3", "duplicate"), meaningZh: a.meaningZh };
    const words = [target, a, duplicate];
    const relations = [relation("target", "alpha")];
    expect(pickExamDistractors(target, words, relations, 0)).toEqual([]);
    expect(pickExamDistractors(target, words, relations)).toEqual([a]);
  });

  // Characterize the current greedy policy; not a requirement to prefer shortage.
  // A caller must not pad a short result with unsafe options.
  it("characterizes greedy shortage even when a safe triple exists", () => {
    const target = word("T", "target");
    const a = { ...word("A", "alpha"), wordVariants: ["alpha", "beta", "gamma"] };
    const b = word("B", "beta"), c = word("C", "gamma"), d = word("D", "delta");
    const pool = [target, a, b, c, d];
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999999);
    try {
      expect(pickExamDistractors(target, pool, []).map(x => x.word)).toEqual(["alpha", "delta"]);
      expect(pickExamDistractors(target, pool, [relation("target", "alpha")]).map(x => x.word)).toEqual(["alpha", "delta"]);
      expect(pickExamDistractors(target, [target, b, c, d], []).map(x => x.word).sort()).toEqual(["beta", "delta", "gamma"]);
    } finally {
      random.mockRestore();
    }
  });

  it("does not resolve a shared related spelling by pool order", () => {
    const target = word("T", "target");
    const a = { ...word("A", "alpha", "LV6"), wordVariants: ["alpha", "shared"] };
    const b = { ...word("B", "beta", "LV6"), wordVariants: ["beta", "shared"] };
    const c = { ...word("C", "gamma", "LV6"), wordVariants: ["gamma", "shared"] };
    const safe = word("S", "safe");
    for (const candidates of [[a, b, c], [c, b, a]]) {
      const pool = [target, ...candidates, safe];
      expect(pickExamDistractors(target, pool, [relation("target", "shared")], 1)).toEqual([safe]);
      expect(pickExamDistractors(target, pool, [relation("target", "alpha")], 1)).toEqual([a]);
    }
    // Repeated records of the same canonical ID are not distinct word identities.
    expect(pickExamDistractors(target, [a, { ...a }, safe],
      [relation("target", "shared")], 1)).toEqual([a]);
  });

  it("does not apply a curated relation from an ambiguous source spelling", () => {
    const a = { ...word("A", "alpha"), wordVariants: ["alpha", "shared"] };
    const b = { ...word("B", "beta"), wordVariants: ["beta", "shared"] };
    const safe = word("S", "safe");
    const curated = word("C", "curated", "LV6");
    for (const target of [a, b]) {
      for (const pool of [[a, b, safe, curated], [b, a, safe, curated]]) {
        expect(pickExamDistractors(target, pool, [relation("shared", "curated")], 1)).toEqual([safe]);
        expect(pickExamDistractors(target, pool, [relation(target.word, "curated")], 1)).toEqual([curated]);
        const withoutTarget = pool.filter(w => w.wordId !== target.wordId);
        expect(pickExamDistractors(target, withoutTarget, [relation("shared", "curated")], 1)).toEqual([safe]);
      }
    }
  });

  it("retains unique source relations when the target is absent or repeated by ID", () => {
    const target = { ...word("T", "target"), wordVariants: ["target", "alias"] };
    const safe = word("S", "safe");
    const curated = word("C", "curated", "LV6");
    const relations = [relation("alias", "curated")];
    expect(pickExamDistractors(target, [safe, curated], relations, 1)).toEqual([curated]);
    expect(pickExamDistractors(target, [target, { ...target }, safe, curated], relations, 1)).toEqual([curated]);
  });
});
