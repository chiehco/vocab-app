import { describe, expect, it, vi } from 'vitest';
import fixture from '../../docs/issue60/w2/lv4u19-art-cloze.fixture.json';
import curriculum from '../features/direct/curriculumLV4Unit19.json';
import { openVerifiedUnitClozePreview, tryOpenVerifiedUnitClozePreview } from './verifiedUnitClozePreview';

const snapshot = JSON.stringify(fixture);

describe('verified LV4 U19 cloze preview', () => {
  it('uses the checked snapshot even if the editor changes while verification is pending', async () => {
    const editor = structuredClone(fixture);
    const pending = openVerifiedUnitClozePreview(JSON.stringify(editor));
    editor.passage = 'replaced';
    editor.questions[0].answer = 'A';
    editor.questions[0].options[0].rationaleZh = 'replaced';

    const attempt = await pending;
    if (!attempt) throw new Error('Expected the selected revision to open');
    expect(attempt.view().passage).toBe(fixture.passage);
    expect(attempt.view().questions).toEqual(fixture.questions.map(q => ({
      id: q.id, blank: q.blank, selected: null,
      options: q.options.map(option => ({ id: option.id, word: option.source.word })),
    })));
    expect(attempt.submit()).toBe(false);
    for (const q of fixture.questions) expect(attempt.select(q.id, q.answer)).toBe(true);
    expect(attempt.result()).toBeNull();
    expect(attempt.submit()).toBe(true);
    expect(attempt.result()?.correct).toBe(5);
    expect(attempt.result()?.questions.map(q => q.options.map(o => o.rationaleZh))).toEqual(
      fixture.questions.map(q => q.options.map(o => o.rationaleZh)),
    );
    expect(await openVerifiedUnitClozePreview(JSON.stringify(editor))).toBeNull();
    expect(fixture.status).toBe('candidate_pending_independent_review');
  });

  it('never falls back to a draft or a previous attempt after a failed check', async () => {
    const first = await openVerifiedUnitClozePreview(snapshot);
    expect(first?.select(fixture.questions[0].id, 'A')).toBe(true);
    for (const input of [
      '{', snapshot + ' ', JSON.stringify({ ...fixture, status: 'approved' }),
      JSON.stringify({ ...fixture, passage: fixture.passage + '!' }),
    ]) expect(await openVerifiedUnitClozePreview(input)).toBeNull();
    const next = await openVerifiedUnitClozePreview(snapshot);
    expect(next?.view().answered).toBe(0);
    expect(next?.result()).toBeNull();
  });

  it('does not reopen the candidate file to obtain the displayed text', async () => {
    vi.resetModules();
    vi.doMock('../../docs/issue60/w2/lv4u19-art-cloze.fixture.json', () => {
      throw new Error('The candidate file must not be read again');
    });
    try {
      const preview = await import('./verifiedUnitClozePreview');
      const attempt = await preview.openVerifiedUnitClozePreview(snapshot);
      expect(attempt?.view().passage).toBe(fixture.passage);
    } finally {
      vi.doUnmock('../../docs/issue60/w2/lv4u19-art-cloze.fixture.json');
      vi.resetModules();
    }
  });

  it('rejects even a metadata-only curriculum change with the original passage', async () => {
    const stripped = JSON.stringify(curriculum, (key, value) =>
      key === 'approvalSource' ? undefined : value,
    );
    expect(stripped).not.toBe(JSON.stringify(curriculum));
    vi.resetModules();
    vi.doMock('../features/direct/curriculumLV4Unit19.json', () => ({
      default: JSON.parse(stripped),
    }));
    try {
      const changed = await import('./verifiedUnitClozePreview');
      expect(await changed.openVerifiedUnitClozePreview(snapshot)).toBeNull();
      expect(await changed.tryOpenVerifiedUnitClozePreview(snapshot)).toEqual({
        ok: false, reason: 'curriculum-mismatch', message: expect.stringContaining('教材'),
      });
    } finally {
      vi.doUnmock('../features/direct/curriculumLV4Unit19.json');
      vi.resetModules();
    }
  });

  it('does not open the preview if the digest service is unavailable', async () => {
    vi.stubGlobal('crypto', undefined);
    try {
      expect(await openVerifiedUnitClozePreview(snapshot)).toBeNull();
      expect(await tryOpenVerifiedUnitClozePreview(snapshot)).toEqual({
        ok: false, reason: 'verification-unavailable', message: expect.stringContaining('HTTPS'),
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('rejects changed or incomplete candidates without returning an attempt', async () => {
    for (const input of ['', '{', snapshot + ' ', JSON.stringify({ ...fixture, status: 'approved' })]) {
      expect(await tryOpenVerifiedUnitClozePreview(input)).toEqual({
        ok: false, reason: 'candidate-mismatch', message: expect.stringContaining('短文'),
      });
    }
  });

  it('rejects a preview for a different ID even after both digests match', async () => {
    vi.resetModules();
    vi.doMock('./unitClozePreview', () => ({
      openUnitClozePreview: () => ({ view: () => ({ id: 'unrelated' }) }),
    }));
    try {
      const preview = await import('./verifiedUnitClozePreview');
      expect(await preview.tryOpenVerifiedUnitClozePreview(snapshot)).toEqual({
        ok: false, reason: 'invalid-preview', message: expect.stringContaining('題目'),
      });
      expect(await preview.openVerifiedUnitClozePreview(snapshot)).toBeNull();
    } finally {
      vi.doUnmock('./unitClozePreview');
      vi.resetModules();
    }
  });

  it('distinguishes failure on the second digest from a changed curriculum and allows a fresh retry', async () => {
    const subtle = globalThis.crypto.subtle;
    const digest = vi.fn()
      .mockImplementationOnce(subtle.digest.bind(subtle))
      .mockRejectedValueOnce(new Error('internal error'));
    vi.stubGlobal('crypto', { subtle: { digest } });
    try {
      const result = await tryOpenVerifiedUnitClozePreview(snapshot);
      expect(digest).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        ok: false, reason: 'verification-unavailable', message: expect.stringContaining('HTTPS'),
      });
      expect(JSON.stringify(result)).not.toContain('internal error');
    } finally {
      vi.unstubAllGlobals();
    }
    const retry = await tryOpenVerifiedUnitClozePreview(snapshot);
    if (!retry.ok) throw new Error(retry.message);
    expect(retry.attempt.view().answered).toBe(0);
    expect(retry.attempt.result()).toBeNull();
  });
});
