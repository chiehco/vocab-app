import {beforeNextPartialDataText,beforeNextPartialPracticeIds} from '../direct/lv4Published.testSupport';
import {expect,it,vi} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import cards from './lv4TwentyUnitApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261130/twenty-unit-approved.json';
import {approvedCurriculumCards,approvedCurriculumItem,approvedWordIllustration} from './approvedCurriculum';
import {beforeLV4ResolverSource,beforeTwentyUnitResolverSource,beforeNextNineteenResolverSource} from '../direct/lv4Published.testSupport';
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

it('binds77 approved pairs including four v2 images and5 exact prior reuses',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(82);
 expect(new Set(cards.map(c=>c.learningItemId)).size).toBe(82);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(82);
 expect(proof.assets).toHaveLength(69);expect(proof.newIds).toBe(0);
 expect(proof.userApproval).toMatchObject({decision:'D-141',newApprovedPairs:77,existingExactReuses:5,pendingExcludedIds:[]});
 expect(proof.userApproval.reply).toBe('好；通過');
 expect(cards.filter(c=>c.secondaryOnGeneralCard).map(c=>c.displayWord)).toEqual(proof.runtimeBefore.filter(r=>r.primary!==null||r.word==='measure(s)').map(r=>r.word));
 expect(proof.units).toEqual([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,21,22,23,24]);
 expect(new Set(proof.assets.map(a=>a.pngSha256)).size).toBe(69);
 for(const [word,sha]of [['disappoint','2ff2e1a82902ff9c6d0a8f49237a947c26344f14d07f30fd760480422c2d1386'],['disappointment','f28d73e7d938bd20cf2da341a6db13f4f54da514d61afceaa10c96a997298d7c'],['importance','5d461bd1710b2e9dbd4c72503ec092e0f103c61865bab27dcfa414f5bf39ca70'],['helicopter','6b051934e21288a02b9aa00024089b50b9414273647f2e4501374e2f0f5a741a']])expect(cards.find(c=>c.displayWord===word)!.approval.originalPngSha256).toBe(sha);
 const enlargement=cards.find(c=>c.displayWord==='enlargement')!;
 expect(enlargement.illustration.path).toBe('wordbeast/lv4-sixth-middle-approved-20261130/U16-24-enlarge-ed5a08428be7.webp');
 expect(proof.userApproval.approvalDecisions).toEqual(['D-140','D-141']);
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
 const current=beforeNextNineteenResolverSource(proof.path,readFileSync(proof.path,'utf8').replaceAll('\r\n','\n'));
 expect(current).toBe(proof.afterText);expect(hash(current)).toBe(proof.afterLfSha256);
 expect(beforeTwentyUnitResolverSource(proof.path,current)).toBe(proof.beforeText);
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

it('canonical measure resolves the approved noun without changing the verb primary or picture eligibility',()=>{
 const source=approvedCurriculumItem('LI-LV4U02-V044')!;
 expect({displayWord:source.displayWord,sensePos:source.sensePos,targetMeaningZh:source.targetMeaningZh}).toEqual({displayWord:'measure(s)',sensePos:'n.',targetMeaningZh:'措施'});
 for(const word of ['measure','measures','measure(s)']){
  expect(approvedCurriculumCards(word,'W001539').map(c=>({id:c.learningItemId,pos:c.sensePos,meaning:c.targetMeaningZh}))).toContainEqual({id:'LI-LV4U02-V044',pos:'n.',meaning:'措施'});
  expect(approvedWordIllustration(word,'W001539')).toBeUndefined();
  expect(canUsePicturePrompt('W001539',word)).toBe(false);
  expect(approvedCurriculumCards(word,'W999999')).toEqual([]);
 }
 expect(source.secondaryOnGeneralCard).toBe(true);
 expect(proof.formalWordsBefore.find(w=>w.wordId==='W001539')).toMatchObject({word:'measure',pos:'v.',posAll:['v.']});
});
