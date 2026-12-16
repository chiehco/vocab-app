import {recoveredUnit18OriginalItems} from './recoveredUnit18History.testSupport';
import {beforeU03DirectNames} from './lv3U03Starter.testSupport';
import {beforeLV4PublishedTexts} from './lv4Published.testSupport';
import {recoveredUnit12OriginalItems} from './recoveredUnit12History.testSupport';
import {auditContract, auditHash, isAuditUnitStep, loadLV3Chain, lv3AfterUnitPublishedTexts} from './lv3Audit.testSupport';
import lv3Checkpoint from '../../../docs/lv3-audit-20261107/U01-checkpoint.json';
import {lv3Unit1BeforeAudit} from './lv3Unit1Audit.testSupport';
import {lv2Unit50BeforeAudit} from './lv2Unit50Audit.testSupport';
import currentLV2Unit50 from './curriculumLV2Unit50.json';
import {lv2Unit49BeforeAudit} from './lv2Unit49Audit.testSupport';
import currentLV2Unit49 from './curriculumLV2Unit49.json';
import {lv2Unit48BeforeAudit} from './lv2Unit48Audit.testSupport';
import currentLV2Unit48 from './curriculumLV2Unit48.json';
import {lv2Unit47BeforeAudit} from './lv2Unit47Audit.testSupport';
import currentLV2Unit47 from './curriculumLV2Unit47.json';
import {lv2Unit46BeforeAudit} from './lv2Unit46Audit.testSupport';
import currentLV2Unit46 from './curriculumLV2Unit46.json';
import {lv2Unit45BeforeAudit} from './lv2Unit45Audit.testSupport';
import currentLV2Unit45 from './curriculumLV2Unit45.json';
import {lv2Unit44BeforeAudit} from './lv2Unit44Audit.testSupport';
import currentLV2Unit44 from './curriculumLV2Unit44.json';
import currentLV2Unit43 from './curriculumLV2Unit43.json';
import {lv2Unit43BeforeAudit} from './lv2Unit43Audit.testSupport';
import currentLV2Unit42 from './curriculumLV2Unit42.json';
import {lv2Unit42BeforeAudit} from './lv2Unit42Audit.testSupport';
import currentLV2Unit41 from './curriculumLV2Unit41.json';
import {lv2Unit41BeforeAudit} from './lv2Unit41Audit.testSupport';
import currentLV2Unit40 from './curriculumLV2Unit40.json';
import {lv2Unit40BeforeAudit} from './lv2Unit40Audit.testSupport';
import currentLV2Unit39 from './curriculumLV2Unit39.json';
import {lv2Unit39BeforeAudit} from './lv2Unit39Audit.testSupport';
import currentLV2Unit38 from './curriculumLV2Unit38.json';
import {lv2Unit38BeforeAudit} from './lv2Unit38Audit.testSupport';
import currentLV2Unit37 from './curriculumLV2Unit37.json';
import {lv2Unit37BeforeAudit} from './lv2Unit37Audit.testSupport';
import currentLV2Unit36 from './curriculumLV2Unit36.json';
import {lv2Unit36BeforeAudit} from './lv2Unit36Audit.testSupport';
import currentLV2Unit35 from './curriculumLV2Unit35.json';
import {lv2Unit35BeforeAudit} from './lv2Unit35Audit.testSupport';
import currentLV2Unit34 from './curriculumLV2Unit34.json';
import {lv2Unit34BeforeAudit} from './lv2Unit34Audit.testSupport';
import currentLV2Unit33 from './curriculumLV2Unit33.json';
import {lv2Unit33BeforeAudit} from './lv2Unit33Audit.testSupport';
import currentLV2Unit32 from './curriculumLV2Unit32.json';
import {lv2Unit32BeforeAudit} from './lv2Unit32Audit.testSupport';
import currentLV2Unit31 from './curriculumLV2Unit31.json';
import {lv2Unit31BeforeAudit} from './lv2Unit31Audit.testSupport';
import currentLV2Unit30 from './curriculumLV2Unit30.json';
import {lv2Unit30BeforeAudit} from './lv2Unit30Audit.testSupport';
import currentLV2Unit29 from './curriculumLV2Unit29.json';
import {lv2Unit29BeforeAudit} from './lv2Unit29Audit.testSupport';
import currentLV2Unit28 from './curriculumLV2Unit28.json';
import {lv2Unit28BeforeAudit} from './lv2Unit28Audit.testSupport';
import currentLV2Unit27 from './curriculumLV2Unit27.json';
import {lv2Unit27BeforeAudit} from './lv2Unit27Audit.testSupport';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import baseline from '../../../scripts/fixtures/recovered-unit-integration-baseline.json';
import pack12 from './curriculumLV3Unit12.json';
import pack18 from './curriculumLV3Unit18.json';
import pack21 from './curriculumLV6Unit21.json';
import { findUnit, templateGroup, type LearningItem } from './model';
import { groupWordIds } from './groupScope';
import { textbookUnits } from '../vocabulary/textbookCatalog';
import { practiceIds } from '../vocabulary/model';
import { releasedUnit20BeforePracticeRevision } from './lv4U20PracticeRevision.testSupport';
import currentUnit16 from './curriculumLV1Unit16.json';
import { unit16BeforeAudit } from './lv1Unit16Audit.testSupport';
import currentUnit17 from './curriculumLV1Unit17.json';
import { unit17BeforeAudit } from './lv1Unit17Audit.testSupport';

import currentUnit18 from './curriculumLV1Unit18.json';
import { unit18BeforeAudit } from './lv1Unit18Audit.testSupport';

import currentUnit19 from './curriculumLV1Unit19.json';
import { unit19BeforeAudit } from './lv1Unit19Audit.testSupport';

import currentUnit20 from './curriculumLV1Unit20.json';
import { unit20BeforeAudit } from './lv1Unit20Audit.testSupport';

import currentUnit21 from './curriculumLV1Unit21.json';
import { unit21BeforeAudit } from './lv1Unit21Audit.testSupport';

function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    const row = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(row).sort().map(key => [key, stable(row[key])]));
  }
  return value;
}
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');

// All 131 direct JSON files belong to the authenticated checkpoint. Eighteen
// have later audited changes; rereading the complete migration proof for each
// of the other 113 files adds no coverage. Their actual bytes remain guarded.
function historicalDirectProjection() {
  const chain = loadLV3Chain();
  expect(auditHash(lv3Checkpoint)).toBe('6008609dda537f69ef0880d6482c713b1e6e75ec0fa8c3a4af71cdee9b08e4f0');
  const guards: Record<string, string> = lv3Checkpoint.inputs;
  const paths = Object.keys(guards).filter(path => path.startsWith('src/features/direct/') && path.endsWith('.json')).sort();
  const changed = new Set(chain.slice(1).filter(step => step.entry.status === 'committed').filter(isAuditUnitStep)
    .flatMap(step => Object.keys(auditContract(step.manifest).files)).filter(path => paths.includes(path)));
  expect([...changed].sort()).toEqual([
    'src/features/direct/curriculumLV3Unit10.json',
    'src/features/direct/curriculumLV3Unit11.json',
    'src/features/direct/curriculumLV3Unit12.json',
    'src/features/direct/curriculumLV3Unit13.json',
    'src/features/direct/curriculumLV3Unit14.json',
    'src/features/direct/curriculumLV3Unit15.json',
    'src/features/direct/curriculumLV3Unit16.json',
    'src/features/direct/curriculumLV3Unit17.json',
    'src/features/direct/curriculumLV3Unit18.json',
    'src/features/direct/curriculumLV3Unit19.json',
    'src/features/direct/curriculumLV3Unit20.json',
    'src/features/direct/curriculumLV3Unit4.json', 'src/features/direct/curriculumLV3Unit5.json',
    'src/features/direct/curriculumLV3Unit6.json', 'src/features/direct/curriculumLV3Unit7.json',
    'src/features/direct/curriculumLV3Unit8.json', 'src/features/direct/curriculumLV3Unit9.json',
    'src/features/direct/curriculumUnit2.json',
  ]);
  expect(paths).toHaveLength(131);
  expect(paths.filter(path => !changed.has(path))).toHaveLength(113);
  const project = (documents: Record<string, string>) => {
    const entries = Object.entries(documents).map(([path, raw]) => {
      if (!paths.includes(path)) throw new Error('Unregistered out-of-domain direct JSON path');
      return [path, raw.replace(/\r\n/g, '\n')] as const;
    });
    // The LV3 inverse already checks later publications. Only untouched files
    // need the separate release projection and the independent U01 byte guard.
    const audited = entries.filter(([path]) => changed.has(path));
    const untouched = entries.filter(([path]) => !changed.has(path));
    const restored: Record<string, string> = audited.length ? lv3AfterUnitPublishedTexts('LV3-U01', Object.fromEntries(audited)) : {};
    const original = beforeLV4PublishedTexts(Object.fromEntries(untouched));
    return entries.map(([path]) => {
      if (changed.has(path)) return JSON.parse(restored[path]);
      const text = original[path];
      expect(createHash('sha256').update(text).digest('hex'), 'Unchanged checkpoint bytes: ' + path).toBe(guards[path]);
      return JSON.parse(text);
    });
  };
  return {paths, changed, project};
}

const historicalFileBatches = [
  {label: 'changed files 1-6', changed: true, start: 0, end: 6},
  {label: 'changed files 7-12', changed: true, start: 6, end: 12},
  {label: 'changed files 13-18', changed: true, start: 12, end: 18},
  {label: 'unchanged files 1-57', changed: false, start: 0, end: 57},
  {label: 'unchanged files 58-113', changed: false, start: 57, end: 113},
] as const;

function historicalBatchPaths(paths: string[], changed: Set<string>, batch: typeof historicalFileBatches[number]) {
  return paths.filter(path => changed.has(path) === batch.changed).slice(batch.start, batch.end);
}

it('partitions all historical direct files and baseline units exactly once', () => {
  const {paths, changed} = historicalDirectProjection();
  const batches = historicalFileBatches.map(batch => historicalBatchPaths(paths, changed, batch));
  const coveredPaths = batches.flat();
  expect(batches.map(batch => batch.length)).toEqual([6, 6, 6, 57, 56]);
  expect(coveredPaths).toHaveLength(131);
  expect(new Set(coveredPaths).size).toBe(131);
  expect([...coveredPaths].sort()).toEqual(paths);
  const owners = new Map<string, string>();
  const recordOwner = (value: unknown, path: string) => {
    if (Array.isArray(value)) { value.forEach(row => recordOwner(row, path)); return; }
    if (!value || typeof value !== 'object') return;
    const row = value as Record<string, unknown>;
    const template = row.template as {templateId: string} | undefined;
    const templateId = template && Array.isArray(row.learningItems) ? template.templateId
      : typeof row.templateId === 'string' && Array.isArray(row.items) ? row.templateId : undefined;
    if (templateId) {
      expect(owners.has(templateId), `Duplicate installed template: ${templateId}`).toBe(false);
      owners.set(templateId, path);
    }
  };
  for (const path of paths) recordOwner(JSON.parse(readFileSync(path, 'utf8')), path);
  expect(owners.size).toBe(127);
  expect(baseline.previousUnits).toHaveLength(124);
  expect(new Set(baseline.previousUnits.map(old => old.templateId)).size).toBe(124);
  for (const old of baseline.previousUnits) {
    const path = owners.get(old.templateId);
    expect(path, `Installed historical template: ${old.templateId}`).toBeDefined();
    expect(batches.filter(batch => batch.includes(path!)), `Exactly one batch: ${old.templateId}`).toHaveLength(1);
  }
});

it.each(historicalFileBatches)('retains historical curriculum and question identities with the audited cubes gloss addition: $label', batch => {
  const existing = new Map<string, {items: unknown[]; questions: unknown[]}>();
  const installed = new Map<string, {items: unknown[]; questions: unknown[]}>();
  const record = (value: unknown, target = existing) => {
    if (Array.isArray(value)) { value.forEach(v => record(v, target)); return; }
    if (!value || typeof value !== 'object') return;
    const row = value as Record<string, unknown>;
    const template = row.template as {templateId: string} | undefined;
    if (template && Array.isArray(row.learningItems)) target.set(template.templateId,
      {items: row.learningItems, questions: (row.questions ?? row.grammarQuestions ?? []) as unknown[]});
    else if (typeof row.templateId === 'string' && Array.isArray(row.items)) target.set(row.templateId,
      {items: row.items, questions: (row.questions ?? []) as unknown[]});
  };
  const dir = new URL('./', import.meta.url);
  const {paths, changed, project} = historicalDirectProjection();
  const files = beforeU03DirectNames(readdirSync(dir).filter(name => name.endsWith('.json')));
  expect(files.map(file => 'src/features/direct/' + file).sort(), 'No missing or out-of-domain JSON files').toEqual(paths);
  const selected = historicalBatchPaths(paths, changed, batch);
  const documents = Object.fromEntries(selected.map(path => [path, readFileSync(path, 'utf8')]));
  for (const text of Object.values(documents)) record(JSON.parse(text), installed);
  const restored = project(documents);
  expect(restored).toHaveLength(selected.length);
  for (const document of restored) record(document);
  expect(baseline.previousUnits).toHaveLength(124);
  for (const old of baseline.previousUnits.filter(old => installed.has(old.templateId))) {
    const retained = existing.get(old.templateId)!;
    expect(retained, old.templateId).toBeDefined();
    expect(retained.items).toHaveLength(old.count);
    // Undo only exact recorded edits for the immutable historical fingerprint.
    // The real installed units remain checked below; no unit or old hash is omitted.
    const priorPractice = old.templateId === 'LV4-U20' ? releasedUnit20BeforePracticeRevision() : undefined;
    let priorItems=priorPractice?.learningItems ?? retained.items;
    if(old.templateId==='TEXTBOOK-LV3-U01')priorItems=lv3Unit1BeforeAudit('curriculum',{learningItems:retained.items}).learningItems;
    if(old.templateId === 'TEXTBOOK-LV1-U16'){
      expect(retained.items).toEqual(currentUnit16.learningItems);
      priorItems=unit16BeforeAudit(currentUnit16).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV1-U17'){
      expect(retained.items).toEqual(currentUnit17.learningItems);
      priorItems=unit17BeforeAudit(currentUnit17).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV1-U18'){
      expect(retained.items).toEqual(currentUnit18.learningItems);
      priorItems=unit18BeforeAudit(currentUnit18).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV1-U19'){
      expect(retained.items).toEqual(currentUnit19.learningItems);
      priorItems=unit19BeforeAudit(currentUnit19).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV1-U20'){
      expect(retained.items).toEqual(currentUnit20.learningItems);
      priorItems=unit20BeforeAudit(currentUnit20).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV1-U21'){
      expect(retained.items).toEqual(currentUnit21.learningItems);
      priorItems=unit21BeforeAudit(currentUnit21).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U43'){
      expect(retained.items).toEqual(currentLV2Unit43.learningItems);
      priorItems=lv2Unit43BeforeAudit(currentLV2Unit43).learningItems;
    }
    if(old.templateId==='TEXTBOOK-LV2-U44'){
      expect(retained.items).toEqual(currentLV2Unit44.learningItems);
      priorItems=lv2Unit44BeforeAudit(currentLV2Unit44).learningItems;
    }else if(old.templateId==='TEXTBOOK-LV2-U50'){
      expect(retained.items).toEqual(currentLV2Unit50.learningItems);
      priorItems=lv2Unit50BeforeAudit(currentLV2Unit50).learningItems;
    }else if(old.templateId==='TEXTBOOK-LV2-U49'){
      expect(retained.items).toEqual(currentLV2Unit49.learningItems);
      priorItems=lv2Unit49BeforeAudit(currentLV2Unit49).learningItems;
    }else if(old.templateId==='TEXTBOOK-LV2-U48'){
      expect(retained.items).toEqual(currentLV2Unit48.learningItems);
      priorItems=lv2Unit48BeforeAudit(currentLV2Unit48).learningItems;
    }else if(old.templateId==='TEXTBOOK-LV2-U47'){
      expect(retained.items).toEqual(currentLV2Unit47.learningItems);
      priorItems=lv2Unit47BeforeAudit(currentLV2Unit47).learningItems;
    }else if(old.templateId==='TEXTBOOK-LV2-U46'){
      expect(retained.items).toEqual(currentLV2Unit46.learningItems);
      priorItems=lv2Unit46BeforeAudit(currentLV2Unit46).learningItems;
    }else if(old.templateId==='TEXTBOOK-LV2-U45'){
      expect(retained.items).toEqual(currentLV2Unit45.learningItems);
      priorItems=lv2Unit45BeforeAudit(currentLV2Unit45).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U42'){
      expect(retained.items).toEqual(currentLV2Unit42.learningItems);
      priorItems=lv2Unit42BeforeAudit(currentLV2Unit42).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U41'){
      expect(retained.items).toEqual(currentLV2Unit41.learningItems);
      priorItems=lv2Unit41BeforeAudit(currentLV2Unit41).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U40'){
      expect(retained.items).toEqual(currentLV2Unit40.learningItems);
      priorItems=lv2Unit40BeforeAudit(currentLV2Unit40).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U39'){
      expect(retained.items).toEqual(currentLV2Unit39.learningItems);
      priorItems=lv2Unit39BeforeAudit(currentLV2Unit39).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U38'){
      expect(retained.items).toEqual(currentLV2Unit38.learningItems);
      priorItems=lv2Unit38BeforeAudit(currentLV2Unit38).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U37'){
      expect(retained.items).toEqual(currentLV2Unit37.learningItems);
      priorItems=lv2Unit37BeforeAudit(currentLV2Unit37).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U36'){
      expect(retained.items).toEqual(currentLV2Unit36.learningItems);
      priorItems=lv2Unit36BeforeAudit(currentLV2Unit36).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U35'){
      expect(retained.items).toEqual(currentLV2Unit35.learningItems);
      priorItems=lv2Unit35BeforeAudit(currentLV2Unit35).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U34'){
      expect(retained.items).toEqual(currentLV2Unit34.learningItems);
      priorItems=lv2Unit34BeforeAudit(currentLV2Unit34).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U33'){
      expect(retained.items).toEqual(currentLV2Unit33.learningItems);
      priorItems=lv2Unit33BeforeAudit(currentLV2Unit33).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U32'){
      expect(retained.items).toEqual(currentLV2Unit32.learningItems);
      priorItems=lv2Unit32BeforeAudit(currentLV2Unit32).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U31'){
      expect(retained.items).toEqual(currentLV2Unit31.learningItems);
      priorItems=lv2Unit31BeforeAudit(currentLV2Unit31).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U30'){
      expect(retained.items).toEqual(currentLV2Unit30.learningItems);
      priorItems=lv2Unit30BeforeAudit(currentLV2Unit30).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U29'){
      expect(retained.items).toEqual(currentLV2Unit29.learningItems);
      priorItems=lv2Unit29BeforeAudit(currentLV2Unit29).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U28'){
      expect(retained.items).toEqual(currentLV2Unit28.learningItems);
      priorItems=lv2Unit28BeforeAudit(currentLV2Unit28).learningItems;
    }
    if(old.templateId === 'TEXTBOOK-LV2-U27'){
      expect(retained.items).toEqual(currentLV2Unit27.learningItems);
      priorItems=lv2Unit27BeforeAudit(currentLV2Unit27).learningItems;
    }
    expect(hash(priorItems), old.templateId).toBe(old.itemsHash);
    const originalQuestions = structuredClone(priorPractice?.questions ?? retained.questions);
    if (old.templateId === 'LV4-U20') {
      // The 2026-10-31 rationale batch adds this one existing optional field.
      // Verify the exact new payload, then restore only that field for the
      // immutable historical snapshot; never exclude the unit or other fields.
      expect(hash(originalQuestions)).toBe('2e3fab8927f0f56429931272eee4fa54b8897f11ded5e47cbb6a6ee4341cfcee');
      const cube = originalQuestions.find(q => (q as {questionId?: string}).questionId === 'CHOICE-CLOZE-ORIG-LV4U20-cube') as {
        options: {id: string; text: string; meaningZh?: string}[];
      } | undefined;
      const option = cube?.options.find(o => o.id === 'A' && o.text === 'cubes');
      expect(option?.meaningZh).toBe('n. 立方體；方塊（cube 的複數）');
      delete option!.meaningZh;
    }
    expect(hash(originalQuestions), old.templateId).toBe(old.questionsHash);
    const runtimeItems = findUnit(old.templateId)?.items;
    if (old.templateId === 'IVY-LV3-U02') {
      // The sealed source is still checked by the checkpoint and historical hashes above.
      // Assert the entire runtime array against one independently specified original-example
      // revision; do not call the production overlay to construct the expectation.
      const sourceItems = installed.get(old.templateId)!.items as LearningItem[];
      const targets = sourceItems.filter(item => item.learningItemId === 'LI-LV3U02-prohibit');
      expect(targets).toHaveLength(1);
      const target = targets[0]!;
      expect(target).toMatchObject({
        officialWordId: 'W004676',
        originalExample: {
          workExampleId: 'ORIG-20260912-LV3U02-006',
          answer: 'prohibit',
          sentenceEn: "The contest rules prohibit copying another team's design.",
          sentenceZh: '比賽規則禁止抄襲其他隊伍的設計。',
          blankSentence: "The contest rules _____ copying another team's design.",
        },
      });
      const expectedItems = sourceItems.map(item => item !== target ? item : {
        ...item,
        revisionReviewRef: 'https://github.com/chiehco/vocab-app/pull/63#issuecomment-7249621597',
        originalExample: {
          ...item.originalExample!,
          sentenceEn: "The contest rules prohibit copying another team's design; any team that copies is disqualified.",
          sentenceZh: '比賽規則禁止抄襲其他隊伍的設計；任何抄襲的隊伍都會被取消資格。',
          blankSentence: "The contest rules _____ copying another team's design; any team that copies is disqualified.",
        },
      });
      expect(runtimeItems).toEqual(expectedItems);
    } else if (old.templateId === 'TEXTBOOK-LV3-U22') {
      // The printed pack is frozen. The reader overlays exactly the approved U22 edits.
      expect(hash(installed.get(old.templateId)!.items)).toBe(old.itemsHash);
      expect(hash(runtimeItems)).toBe('9265abcbc667d0d4d24a331ea3fc8999b28383d72d04bbc15b689dd0bd79e649');
    } else if (old.templateId === 'TEXTBOOK-LV3-U23') {
      expect(hash(installed.get(old.templateId)!.items)).toBe(old.itemsHash);
      expect(hash(runtimeItems)).toBe('58d64917a7cfb34a0d75fd63803505839567f6e2fb7707afec9fc9a3a1c24973');
    } else {
      expect(runtimeItems).toEqual(installed.get(old.templateId)!.items);
    }
  }
});

it.each([1, 2])('keeps mixed projections ordered and rechecks entry %i after a successful read', index => {
  const {project} = historicalDirectProjection();
  const paths = ['src/features/direct/curriculumLV3Unit10.json', 'src/features/direct/curriculumLV1Unit16.json',
    'src/features/direct/curriculumLV3Unit9.json'];
  const documents = Object.fromEntries(paths.map(path => [path, readFileSync(path, 'utf8')]));
  const original = { ...documents };
  const restored = project(documents);
  expect(restored.map(d => d.template.templateId)).toEqual(paths.map(p => JSON.parse(documents[p]).template.templateId));
  expect(documents).toEqual(original);
  const path = paths[index];
  expect(() => project({ ...documents, [path]: documents[path] + ' ' })).toThrow();
  expect(documents).toEqual(original);
});

it.each([
  'curriculumLV3Unit13', 'curriculumLV3Unit12', 'curriculumLV3Unit10', 'curriculumLV3Unit6', 'curriculumLV1Unit16',
])('rejects unknown bytes and fields in %s', name => {
  const {project} = historicalDirectProjection();
  const path = 'src/features/direct/' + name + '.json';
  const text = readFileSync(path, 'utf8');
  expect(() => project({[path]: text + ' '})).toThrow();
  expect(() => project({[path]: JSON.stringify({...JSON.parse(text), unrecordedField: true}) + '\n'})).toThrow();
});

it('rejects out-of-domain direct files and drift in installed U12 items', () => {
  const {project} = historicalDirectProjection();
  expect(() => project({'src/features/direct/unrecorded.json': '{}\n'})).toThrow(/out-of-domain/);
  const changedCallerItems=structuredClone(pack12.learningItems);
  changedCallerItems[0].targetMeaningZh='unrecorded';
  expect(()=>recoveredUnit12OriginalItems(changedCallerItems)).toThrow(/Installed U12 items differ/);
});

it.each([
  {pack: pack12, vocabulary: 119, usage: 63, mapped: 96, unmapped: 22},
  {pack: pack18, vocabulary: 102, usage: 44, mapped: 85, unmapped: 16},
  {pack: pack21, vocabulary: 119, usage: 36, mapped: 74, unmapped: 44},
])('registers $pack.template.templateId as complete text with honest supplement and practice boundaries', ({pack, vocabulary, usage, mapped, unmapped}) => {
  const unit = findUnit(pack.template.templateId)!;
  const catalog = textbookUnits.find(u => u.level === unit.level && u.unit === unit.unit)!;
  expect(unit.items).toEqual(pack.learningItems);
  expect(catalog).toMatchObject({count: vocabulary, usageCount: usage, partial: false});
  expect(catalog.wordIds).toHaveLength(mapped);
  const group = templateGroup(unit.templateId);
  expect(group.itemIds).toEqual(unit.items.map(item => item.learningItemId));
  expect(group.itemIds).toHaveLength(vocabulary + usage);
  expect(groupWordIds(group)).toEqual(catalog.wordIds);
  expect(unit.items.filter(item => item.kind === 'vocabulary' && !item.officialWordId)).toHaveLength(unmapped);
  expect(unit.items.every(item => item.practiceMode === 'read_only' && !item.officialSenseId && !item.illustration && !item.originalExample)).toBe(true);
  expect(practiceIds(unit.items as LearningItem[])).toEqual([]);
  expect(unit.questions).toEqual([]);
  expect(pack.releaseReview).toMatchObject({requiresSeparateDataRelease: true, senseApprovalChange: false, artworkAdopted: false});
  const historical = JSON.parse(readFileSync(new URL(`../../../scripts/drafts/recovered-units/${unit.level}Unit${unit.unit}.curriculum.json`, import.meta.url), 'utf8'));
  const originalItems=unit.level==='LV3'&&unit.unit===12?recoveredUnit12OriginalItems(unit.items):unit.level==='LV3'&&unit.unit===18?recoveredUnit18OriginalItems(unit.items):unit.items;
  expect(originalItems).toEqual(historical.learningItems);
});
