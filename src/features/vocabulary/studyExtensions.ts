import type { NoteRecord, RelationRecord, WordRecord } from '../../db/types';
import { isPublicContent } from '../browser/meaningRecords';

export const sections = ['衍生字', '同反義', '片語', '文法'] as const;
export type Section = typeof sections[number];
export type Entry = { id: string; title: string; label?: string; text: string; wordId?: string; pos?: WordRecord['pos'] };

const reviewed = (row: NoteRecord | RelationRecord) =>
  isPublicContent(row) && (row.status === 'approved' || row.status === 'reviewed');

export function studyExtensions(word: string, relations: RelationRecord[], notes: NoteRecord[], targets: WordRecord[]) {
  const groups: Record<Section, Entry[]> = { 衍生字: [], 同反義: [], 片語: [], 文法: [] };
  const seen = new Set<string>();
  for (const r of relations) {
    if (!reviewed(r)) continue;
    const reverse = r.word !== word;
    if (reverse && (r.relatedWord !== word || r.direction !== 'two_way')) continue;
    const title = reverse ? r.word : r.relatedWord;
    const kind = r.relationType;
    if (kind !== 'derivative' && kind !== 'synonym' && kind !== 'antonym') continue;
    const key = kind + ':' + title;
    if (seen.has(key) || !title || title === word) continue;
    seen.add(key);
    const matches = targets.filter(t => t.word === title && isPublicContent(t));
    const target = matches.length === 1 ? matches[0] : undefined;
    const label = kind === 'synonym' ? '近義' : kind === 'antonym' ? '反義' : reverse ? '原字' : undefined;
    const meaning = target && ['approved', 'reviewed'].includes(target.status)
      ? target.meaningZh : '';
    groups[kind === 'derivative' ? '衍生字' : '同反義'].push({
      id: r.relationId, title, label, wordId: target?.wordId, pos: meaning ? target?.pos : undefined,
      text: meaning || r.note || '',
    });
  }
  for (const n of notes) {
    if (!reviewed(n) || n.word !== word || !n.content.trim()) continue;
    if (n.noteType !== 'phrase' && n.noteType !== 'grammar') continue;
    groups[n.noteType === 'grammar' ? '文法' : '片語'].push({
      id: n.noteId, title: n.title ?? '', text: n.content,
    });
  }
  return groups;
}
