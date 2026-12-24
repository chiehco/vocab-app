import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import { StudyIcon, StudySpeaker } from './StudyControls';
import DictionaryMeanings, { DictionarySenseLabel } from '../browser/DictionaryMeanings';
import { isPublicContent, recordedSummary } from '../browser/meaningRecords';
import WordDetailScreen from '../browser/WordDetailScreen';
import { sections, studyExtensions, type Section } from './studyExtensions';
import './study-card.css';

interface Props {
  cardId: string;
  title: string;
  wordId?: string | null;
  senseId?: string | null;
  pronunciation: string;
  meaning?: string;
  illustration?: { path: string; captionEn: string; captionZh: string };
  imageMeaning?: string;
  example?: { sentenceEn: string; sentenceZh: string };
  hideChinese: boolean;
  onToggleChinese: () => void;
  children?: ReactNode;
}

async function loadDetails(wordId: string) {
  const word = await contentDb.words.get(wordId);
  if (!word || !isPublicContent(word)) return null;
  const [senses, forward, reverse, notes] = await Promise.all([
    contentDb.senses.where('wordId').equals(wordId).toArray(),
    contentDb.relations.where('word').equals(word.word).toArray(),
    contentDb.relations.where('relatedWord').equals(word.word).toArray(),
    contentDb.notes.where('word').equals(word.word).toArray(),
  ]);
  const names = [...forward.map(r => r.relatedWord), ...reverse.map(r => r.word)];
  const targets = names.length ? await contentDb.words.where('word').anyOf(names).toArray() : [];
  return {
    wordId, pos: word.pos, summary: recordedSummary(word, senses),
    groups: studyExtensions(word.word, [...forward, ...reverse], notes, targets),
  };
}

function ExtensionPanel({ groups, openWord, hidden }: {
  groups: ReturnType<typeof studyExtensions>; openWord: (id: string) => void; hidden: boolean;
}) {
  const [selected, select] = useState<Section>();
  const [page, setPage] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Leave the word in place unless the new content extends behind the fixed controls.
    if (selected) panel.current?.scrollIntoView({ block: 'nearest' });
  }, [selected, page]);
  const available = sections.filter(name => groups[name].length);
  if (!available.length) return null;
  const rows = selected ? groups[selected] : [];
  const size = selected === '衍生字' || selected === '同反義' ? 2 : 1;
  const count = Math.ceil(rows.length / size);
  const current = Math.min(page, count - 1);
  return <div className="study-extension" ref={panel}>
    <div className="study-options" role="group" aria-label="延伸學習">
      {available.map(name => <button key={name} type="button" aria-expanded={selected === name}
        onClick={() => { select(selected === name ? undefined : name); setPage(0); }}>
        <StudyIcon name={name} />{name}
      </button>)}
    </div>
    {rows.length > 0 && <section key={selected} aria-label={selected} aria-live="polite">
      {count > 1 && <div className="study-pager">
        <button aria-label={'上一頁' + selected} disabled={!current} onClick={() => setPage(current-1)}><StudyIcon name="back" /></button>
        <span>{current+1} / {count}</span>
        <button aria-label={'下一頁' + selected} disabled={current===count-1} onClick={() => setPage(current+1)}><StudyIcon name="next" /></button>
      </div>}
      {rows.slice(current*size, (current+1)*size).map(row => <div className="study-entry" key={row.id}>
        {row.label && <small>{row.label}</small>}
        {row.wordId ? <button onClick={() => openWord(row.wordId!)}>{row.title} ↗</button>
          : <strong>{hidden ? row.title.replace(/[\p{Script=Han}／]+/gu, '…') || '…' : row.title}</strong>}
        {!hidden && row.text && <span>{row.pos && <em>{row.pos}</em>}{row.text}</span>}
      </div>)}
    </section>}
  </div>;
}

function StudyDialog({ wordId, image, onDismiss }: {
  wordId?: string; image?: ReactNode; onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState(wordId);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      // Close before React detaches the portal so native focus restoration can run.
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected && document.activeElement !== opener) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);
  return createPortal(<dialog ref={ref} className="study-dialog" aria-label={target ? '完整單字卡' : '放大圖卡'}
    // A portal still bubbles React events to the underlying card's swipe handler.
    onPointerDown={event => event.stopPropagation()}
    onCancel={onDismiss} onClickCapture={e => {
      // Keep nested dictionary links inside the dialog, without changing the study URL or bookmark.
      const href = (e.target as Element).closest('a')?.getAttribute('href');
      const id = href?.match(/(?:^|#)\/word\/(W\d+)$/)?.[1];
      if (id && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault(); setTarget(id); e.currentTarget.scrollTop = 0;
      }
    }}>
    <button className="study-dismiss" onClick={onDismiss}>← 返回學習</button>
    {target ? <WordDetailScreen key={target} embeddedWordId={target} /> : image}
  </dialog>, document.body);
}

function Sentence({ sentence, word }: { sentence: string; word: string }) {
  const key = word.toLowerCase();
  return <p lang="en">{sentence.split(/([a-zA-Z]+)/).map((part, i) =>
    key && [key, key+'s', key+'d', key+'ed', key+'ing', key+'est', key+'er'].includes(part.toLowerCase())
      ? <mark key={i}>{part}</mark> : part)}</p>;
}

export default function StudyCard({cardId, title, wordId, senseId, pronunciation, meaning,
  illustration, imageMeaning, example, hideChinese, onToggleChinese, children}: Props) {
  const [dialog, setDialog] = useState<{wordId?: string}>();
  const [failed, setFailed] = useState(false);
  const saveKey = 'learning:favorite:' + cardId;
  const favorite = useLiveQuery(async () => (await progressDb.settings.get(saveKey))?.value === true, [saveKey]);
  const details = useLiveQuery(() => wordId ? loadDetails(wordId) : null, [wordId]);
  const record = details?.wordId === wordId ? details : null;
  const summary = meaning || record?.summary;
  async function toggleFavorite() {
    try {
      if (favorite) await progressDb.settings.delete(saveKey);
      else await progressDb.settings.put({key: saveKey, value: true});
      setFailed(false);
    } catch { setFailed(true); }
  }
  const image = illustration && <img src={import.meta.env.BASE_URL + illustration.path}
    alt={hideChinese ? illustration.captionEn : illustration.captionZh} width="768" height="768" />;
  const sentence = illustration?.captionEn ?? example?.sentenceEn;
  const translation = illustration?.captionZh ?? example?.sentenceZh;
  return <div className={'study-card' + (image ? ' has-art' : '')}>
    <div className="study-heading">
      <div className="study-title">
        <h2 lang="en">{title}</h2>{pronunciation && <StudySpeaker text={pronunciation}/>}
      </div>
      <div className="study-tools">
        <button onClick={onToggleChinese} aria-pressed={hideChinese} title={hideChinese?'顯示中文':'隱藏中文'}>
          <StudyIcon name={hideChinese?'hidden':'eye'} /><span>{hideChinese?'顯示中文':'隱藏中文'}</span>
        </button>
        <button aria-pressed={favorite === true} onClick={toggleFavorite} title={favorite?'取消收藏':'收藏'}>
          <StudyIcon name="star" /><span>{favorite === true?'已收藏':'收藏'}</span>
        </button>
      </div>
      {!hideChinese && summary && <p className="vocab-meaning">
        {!meaning && record?.pos && <em>{record.pos}</em>}{summary}
      </p>}
    </div>
    {image && <button className="study-art" onClick={() => setDialog({})} aria-label="放大圖卡">
      {image}<span aria-hidden="true"><StudyIcon name="expand" /></span>
    </button>}
    <div className="study-copy">
      {sentence && <div className="study-example">
        {image && !hideChinese && <DictionarySenseLabel wordId={wordId} senseId={senseId} />}
        {imageMeaning && imageMeaning !== meaning && !hideChinese && <small>{imageMeaning}</small>}
        <div className="study-sentence"><Sentence sentence={sentence} word={pronunciation}/><StudySpeaker text={sentence}/></div>
        {!hideChinese && <p lang="zh-Hant">{translation}</p>}
      </div>}
      {record?.groups && <ExtensionPanel groups={record.groups} hidden={hideChinese} openWord={id=>setDialog({wordId:id})}/>}
      {!hideChinese && example && illustration && example.sentenceEn !== sentence && <details>
        <summary>情境例句</summary>
        <p lang="en">{example.sentenceEn}</p><p>{example.sentenceZh}</p><StudySpeaker text={example.sentenceEn}/>
      </details>}
      {!hideChinese && wordId && <details>
        <summary>更多詞義與搭配</summary>
        <DictionaryMeanings wordId={wordId}/>
        <button onClick={() => setDialog({wordId})}>查看完整單字卡 →</button>
      </details>}
      {!hideChinese && children}
      {failed && <p role="alert">收藏未能儲存，請再試一次。</p>}
    </div>
    {dialog && <StudyDialog wordId={dialog.wordId} image={image} onDismiss={()=>setDialog(undefined)}/>}
  </div>;
}
