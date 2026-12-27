import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/witch-meaning-20261217.json';
import { beforeAvengeU23Text, beforeWitchMeaningText } from './lv4Published.testSupport';
import type { WordRecord } from '../../db/types';

const text = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

it('keeps only noun senses on the shared witch/wizard card in both dictionaries', () => {
  const words: WordRecord[] = JSON.parse(text('public/data/v1/words.json'));
  const starter: WordRecord[] = JSON.parse(text('public/data/v1/sa-pack.json')).words;
  for (const rows of [words, starter]) {
    expect(rows.filter(row => row.wordId === proof.wordId)).toEqual([
      expect.objectContaining({ word: 'witch/wizard', pos: 'n.', meaningZh: '巫婆；女巫；男巫' }),
    ]);
  }
});

it('changes nothing else in the published files', () => {
  for (const [file, spec] of Object.entries(proof.files)) {
    const current = beforeAvengeU23Text(file, text(file));
    expect(hash(current), file).toBe(spec.afterHash);
    expect(hash(beforeWitchMeaningText(file, current)), file).toBe(spec.beforeHash);
    expect(() => beforeWitchMeaningText(file, current + ' ')).toThrow('drift');
  }
});
