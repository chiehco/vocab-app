import {beforeNextPartialDataText,beforeNextPartialPracticeIds} from '../direct/lv4Published.testSupport';
import {expect,it,vi} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import cards from './lv4NextNineteenApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261201/next-nineteen-approved.json';
import {approvedCurriculumCards,approvedCurriculumItem,approvedWordIllustration} from './approvedCurriculum';
import {beforeLV4ResolverSource,beforeNextNineteenResolverSource,beforeFollowingResolverSource} from '../direct/lv4Published.testSupport';
import {unitsFor} from './textbookCatalog';
import VocabularyScreen from './VocabularyScreen';
import {getWordBeastAsset} from '../wordbeast/wordBeastAssets';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {resolveWordImageClue} from '../../quiz/imageClue';
vi.mock('../modes/useStudyBookmark',()=>({useStudyBookmark:vi.fn()}));
vi.mock('../../hooks/useCardPronunciation',()=>({useCardPronunciation:vi.fn()}));
vi.mock('../wordbeast/useIllustrationMedia',()=>({useIllustrationMedia:vi.fn()}));
const hash=(b:string|Buffer)=>createHash('sha256').update(b).digest('hex');
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');

it('binds76 approved pairs including basic/casualty v2 and14 exact prior reuses',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(90);
 expect(new Set(cards.map(c=>c.learningItemId)).size).toBe(90);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(89);
 expect(proof.assets).toHaveLength(69);expect(proof.newIds).toBe(0);
 expect(proof.userApproval).toMatchObject({decision:'D-143',newApprovedPairs:76,existingExactReuses:14,pendingExcludedIds:[]});
 expect(proof.userApproval.reply).toBe('通過');
 expect(cards.filter(c=>c.secondaryOnGeneralCard).map(c=>c.displayWord)).toEqual(proof.runtimeBefore.filter(r=>r.primary!==null).map(r=>r.word));
 expect(proof.units).toEqual([2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,21,22,23,24]);
 expect(new Set(proof.assets.map(a=>a.pngSha256)).size).toBe(69);
 for(const [word,sha]of [['basic','cb34e5538f7df3a8371105a3dbc177232444c0a9c9849743502503c0717b3ebe'],['casualty','6aec0cc2e5f4215c0a6ff06d1d08523254e8207d1cc767bede27e0fff9bf799f']])expect(cards.find(c=>c.displayWord===word)!.approval.originalPngSha256).toBe(sha);
 expect(cards.find(c=>c.displayWord==='basic')!.illustration.path).not.toContain('essential');
 expect(proof.userApproval.approvalDecisions).toEqual(['D-142','D-143']);
 for(const c of cards)expect(c.illustration.captionEn).not.toMatch(/\b(Amy|John|Mary|Tom|Peter)\b/);
});

it('preserves every protected source, all prior defaults, picture-prompt eligibility and practice count',()=>{
 for(const [path,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(beforeNextPartialDataText(path,readFileSync(path,'utf8').replaceAll('\r\n','\n')))).toBe(sha);
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 for(const u of proof.practiceBaseline)expect(beforeNextPartialPracticeIds(u.unit,units.find(x=>x.unit===u.unit)!.wordIds)).toHaveLength(u.practice);
 for(const card of cards.filter(c=>proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)?.primary!==null)){
  const old=proof.runtimeBefore.find(r=>r.learningItemId===card.learningItemId)!;
  expect(approvedWordIllustration(old.formalHeadword,card.officialWordId)).toEqual(old.primary);
  expect(canUsePicturePrompt(card.officialWordId,old.formalHeadword)).toBe(old.pictureAllowed);
 }
});

it('reverses only the authenticated additive import/spread and rejects unrelated resolver edits',()=>{
 const current=beforeFollowingResolverSource(proof.path,readFileSync(proof.path,'utf8').replaceAll('\r\n','\n'));
 expect(current).toBe(proof.afterText);expect(hash(current)).toBe(proof.afterLfSha256);
 expect(beforeNextNineteenResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(beforeLV4ResolverSource(proof.path,current)).toBe(beforeLV4ResolverSource(proof.path,proof.beforeText));
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated change\n')).toThrow();
 expect(()=>beforeLV4ResolverSource(proof.path,current.replace(proof.afterSpread,proof.beforeSpread))).toThrow();
});

it.each(cards)('routes $reviewId $displayWord to its exact approved image and bilingual captions',card=>{
 expect(approvedCurriculumItem(card.learningItemId)).toEqual(card);
 expect(approvedCurriculumCards(card.displayWord,card.officialWordId)).toContainEqual(card);
 expect(approvedCurriculumCards(card.displayWord,'W999999')).toEqual([]);
 expect(card.sensePos).toBe(card.illustratedSensePos);expect(card.targetMeaningZh).toBe(card.illustratedMeaningZh);
 expect(card.approval.artApproved&&card.approval.pairApproved).toBe(true);
 if(!card.secondaryOnGeneralCard){
  expect(approvedWordIllustration(card.displayWord,card.officialWordId)).toEqual(card.illustration);
  expect(getWordBeastAsset(card.officialWordId,card.displayWord)).toContain(card.illustration.path);
  expect(canUsePicturePrompt(card.officialWordId,card.displayWord)).toBe(false);
 }
 expect(resolveWordImageClue(card.displayWord,'/vocab-app/'+card.illustration.path,'unrelated caption')?.text).toBe(approvedCurriculumCards(card.displayWord,card.officialWordId).find(c=>c.illustration.path===card.illustration.path)!.illustration.captionZh);
 expect(hash(readFileSync('public/'+card.illustration.path))).toBe(card.approval.publishedSha256);
 expect(hash(card.illustration.captionEn+'\n'+card.illustration.captionZh)).toBe(card.approval.captionSha256);
 const n=Number(card.unitName.split(' ').at(-1));
 const html=renderToStaticMarkup(<MemoryRouter initialEntries={[`/vocabulary?level=LV4&unit=${n}&kind=vocabulary&item=${card.learningItemId}`]}><VocabularyScreen/></MemoryRouter>);
 expect(html).toContain(card.illustration.path);expect(html).toContain(escape(card.illustration.captionEn));expect(html).toContain(escape(card.illustration.captionZh));expect(html).toContain(escape(card.illustratedMeaningZh));
});
