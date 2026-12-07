import {beforeEach,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import {useLiveQuery} from 'dexie-react-hooks';
import type {WordRecord} from '../../db/types';
import WordDetailScreen from './WordDetailScreen';
import StudyIllustration from '../wordbeast/StudyIllustration';
import {approvedWordIllustration} from '../vocabulary/approvedCurriculum';
import cards from '../vocabulary/lv4DecemberEighthApprovedCards.json';
import {beforeSharedCaptionSource,validateSharedCaptionSourceProof} from '../vocabulary/lv4SharedCaptionSource.testSupport';
import sourceProof from '../../../docs/lv4-releases-20261207/shared-image-caption-context.json';

vi.mock('dexie-react-hooks',()=>({useLiveQuery:vi.fn()}));
vi.mock('../modes/useStudyBookmark',()=>({useStudyBookmark:vi.fn()}));
vi.mock('../../hooks/useCardPronunciation',()=>({useCardPronunciation:vi.fn()}));
vi.mock('../wordbeast/useIllustrationMedia',()=>({useIllustrationMedia:vi.fn()}));
beforeEach(()=>vi.clearAllMocks());

const card=cards.find(c=>c.learningItemId==='LI-LV4U16-V095')!;
const primary=approvedWordIllustration('sincere',card.officialWordId)!;
const pair={en:card.illustration.captionEn,zh:card.illustration.captionZh};

it('authenticates the later source change and reconstructs the immutable historical bytes',()=>{
 const row=sourceProof.files[0];
 expect(beforeSharedCaptionSource(row.path,readFileSync(row.path,'utf8').replace(/\r\n/g,'\n'))).toBe(row.beforeText);
 expect(row.beforeText).not.toBe(row.afterText);
});

it('rejects unrecorded source changes and paths instead of relaxing historical guards',()=>{
 const row=sourceProof.files[0];
 expect(()=>beforeSharedCaptionSource(row.path,row.afterText+' ')).toThrow(/drift/);
 expect(()=>beforeSharedCaptionSource('src/unrecorded.tsx',row.afterText)).toThrow(/path/);
});

it('rejects changes to the sealed later-source proof itself',()=>{
 const changed=structuredClone(sourceProof);changed.files[0].beforeText+=' ';
 expect(()=>validateSharedCaptionSourceProof(changed)).toThrow(/Immutable/);
});

it('uses the explicit reviewed pair for a shared image while preserving its ordinary default',()=>{
 expect(primary.path).toBe(card.illustration.path);
 expect(primary.captionEn).not.toBe(pair.en);
 const ordinary=renderToStaticMarkup(<StudyIllustration src={'/'+primary.path} word="sincere"/>);
 expect(ordinary).toContain(primary.captionEn);
 expect(ordinary).toContain(primary.captionZh);
 const contextual=renderToStaticMarkup(<StudyIllustration src={'/'+primary.path} word="sincere" captionPair={pair}/>);
 expect(contextual).toContain(pair.en);
 expect(contextual).toContain(pair.zh);
 expect(contextual).not.toContain(primary.captionEn);
});

it('renders each additional curriculum pair with its own captions when word and image are shared',()=>{
 const words=JSON.parse(readFileSync('public/data/v1/words.json','utf8'))as WordRecord[];
 const word=words.find(w=>w.wordId===card.officialWordId)!;
 vi.mocked(useLiveQuery).mockReturnValue(undefined)
  .mockReturnValueOnce(undefined).mockReturnValueOnce(word).mockReturnValueOnce([])
  .mockReturnValueOnce([]).mockReturnValueOnce([]).mockReturnValueOnce([])
  .mockReturnValueOnce([]).mockReturnValueOnce([]).mockReturnValueOnce([]);
 const html=renderToStaticMarkup(<MemoryRouter initialEntries={[`/word/${word.wordId}`]}>
  <Routes><Route path="/word/:wordId" element={<WordDetailScreen/>}/></Routes>
 </MemoryRouter>);
 const marker='<summary>其他教材圖句</summary>',index=html.indexOf(marker);
 expect(index).toBeGreaterThan(-1);
 const ordinary=html.slice(0,index),additional=html.slice(index);
 expect(ordinary).toContain(primary.captionEn);
 expect(ordinary).toContain(primary.captionZh);
 expect(additional).toContain(pair.en);
 expect(additional).toContain(pair.zh);
});
