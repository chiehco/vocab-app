import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './decemberPrimaryD198Cards.json';
import predecessor from './decemberPrimaryD197Cards.json';
import proof from '../../../docs/primary-releases-20261215/approved-D198.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,approvedCurriculumIllustration} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforePrimaryD198ResolverSource,beforeSharedU21Text} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('routes both D198 approved revisions to textbook and general cards with exact bytes',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(2);expect(proof.userApproval.decision).toBe('D-198');
 for(const c of cards){expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);expect(approvedWordIllustration(c.displayWord,c.officialWordId)).toEqual(c.illustration);expect(approvedCurriculumIllustration(c.displayWord,'/vocab-app/'+c.illustration.path)).toEqual(c.illustration);expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);expect(approvedCurriculumCards(c.displayWord,'W999999')).toEqual([]);}
});
it('reuses the accepted paving artwork while preserving independent pave and pavement captions',()=>{
 const pave=predecessor.find(c=>c.sourceDisplayWord==='pave')!,pavement=cards.find(c=>c.sourceDisplayWord==='pavement')!,passport=cards.find(c=>c.sourceDisplayWord==='passport')!;
 expect(pavement.illustration.path).toBe(pave.illustration.path);expect(pavement.illustration.captionEn).toBe('He is laying the pavement.');expect(pavement.illustration.captionZh).toBe('他正在鋪設人行道。');expect(approvedCurriculumItem(pave.learningItemId)).toEqual(pave);expect(pave.illustration.captionEn).toBe('He paves the path with stones.');expect(passport.illustration.captionEn).toBe('The officer checks his passport.');expect(passport.approval.sourceImageSha256).toBe('fdbbdfd2c9994bb8124bd58404a845bcedd4d832736c712c06f619bd8d82d831');
});
it('preserves the affected unit practice memberships and does not enable picture questions',()=>{
 expect(proof.practiceBaseline).toHaveLength(2);for(const c of cards){expect(c.imageQuizAllowed).toBe(false);expect(canUsePicturePrompt(c.officialWordId,c.displayWord)).toBe(false);}for(const u of proof.practiceBaseline)expect(unitsFor({track:'7000',publisher:'ivy',volume:u.level}).find(x=>x.unit===u.unit)!.wordIds).toEqual(u.wordIds);
});
it('leaves dictionary, textbooks and all prior card registries unchanged',()=>{
 for(const [p,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(beforeSharedU21Text(p,text(p))),p).toBe(sha);expect(proof.newAppIds).toBe(0);expect(proof.masterIntake.status).toBe('no_new_headwords');
});
it('authenticates only the incremental resolver layer and previously empty defaults',()=>{
 const current=text(proof.path);expect(current).toBe(proof.afterText);expect(hash(current)).toBe(proof.afterLfSha256);expect(beforePrimaryD198ResolverSource(proof.path,current)).toBe(proof.beforeText);expect(proof.runtimeBefore).toHaveLength(2);expect(proof.runtimeBefore.every(r=>r.primary===null&&r.existingApprovedItem===null)).toBe(true);
});
it('keeps reproducible approval evidence without private paths and adds only one asset',()=>{
 expect(JSON.stringify(proof)).not.toMatch(/(?<![A-Za-z0-9])[A-Za-z]:[\\/]/);expect(proof.userApproval.leafSources).toHaveLength(1);expect(proof.newNativeArtworks).toBe(1);expect(proof.existingApprovedArtNewPairs).toBe(1);expect(proof.assetFiles).toBe(1);expect(proof.excludedPendingWords).toEqual([]);
});
