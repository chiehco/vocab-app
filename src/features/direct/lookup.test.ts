import { describe, expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import { lookupWord } from './lookup';

const token = 'zzlookupfixture';
const row = (meaningZh: string | null, status = 'reviewed', extra: Partial<WordRecord> = {}): WordRecord =>
  ({ word: token, meaningZh, status, ...extra } as WordRecord);

describe('direct lookup dictionary fallback', () => {
  it('does not treat an inherited object property as a glossary entry or word form', () => {
    const result = lookupWord('constructor');
    expect(typeof result.meaning).toBe('string');
    expect(result.source).not.toBe('本機練習字典');
  });

  it.each([
    row('退役', 'retired'),
    row('未知', 'unknown'),
    row('非公開', 'approved', { distributionScope: 'private' }),
    row('停用', 'approved', { active: false }),
    row(null),
    row('   '),
  ])('does not show unavailable or empty dictionary rows: $status $meaningZh', record => {
    expect(lookupWord(token, [record]).source).toBe('尚未收錄');
  });

  it.each(['draft', 'needs_check'])('marks public %s meanings as pending', status => {
    expect(lookupWord(token, [row('待審義', status)])).toEqual({
      word: token, meaning: '待審義', source: '已下載字庫・一般詞義（含待審）',
    });
  });

  it('keeps only public nonblank meanings, deduplicates and does not mutate rows', () => {
    const words = [
      row(' 公開義 ', 'approved'),
      row('公開義', 'reviewed'),
      row('非公開義', 'approved', { distributionScope: 'private' }),
      row('停用義', 'approved', { active: false }),
      row(null),
    ];
    const before = structuredClone(words);
    expect(lookupWord(token, words)).toEqual({
      word: token, meaning: '公開義', source: '已下載字庫・一般詞義',
    });
    expect(words).toEqual(before);
  });

  it('uses the same publication boundary for variant matches', () => {
    const wordVariants = ['zzlookupvariant'];
    expect(lookupWord('zzlookupvariant', [
      row('非公開變體', 'approved', { wordVariants, active: false }),
      row('公開變體', 'reviewed', { wordVariants }),
    ]).meaning).toBe('公開變體');
  });

  it('retains actual glossary precedence and existing curriculum lookup', () => {
    expect(lookupWord('instead of', [row('錯誤覆寫', 'approved', { word: 'instead of' })]))
      .toMatchObject({ meaning: '而不是；取代', source: '本機練習字典' });
    expect(lookupWord('immigrate').meaning).toBeTruthy();
    expect(lookupWord('after work').source).toBe('逐字參考・非片語或整句翻譯');
  });
});
