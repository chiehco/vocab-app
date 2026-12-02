import {expect,it,vi} from 'vitest';
import {approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';

// Two approved variants belonging to the existing shared dictionary identity.
vi.mock('./lv4NextPartialApprovedCards.json',()=>({default:[
 {learningItemId:'LI-LV4U02-V053',displayWord:'congressman',officialWordId:'W005189',sensePos:'n.',targetMeaningZh:'國會議員',unitName:'LV4 Unit 2',illustration:{path:'wordbeast/congress-members.webp',captionEn:'He speaks in Congress.',captionZh:'他在國會發言。'}},
 {learningItemId:'LI-LV4U02-V054',displayWord:'congresswoman',officialWordId:'W005189',sensePos:'n.',targetMeaningZh:'女性國會議員',unitName:'LV4 Unit 2',secondaryOnGeneralCard:true,illustration:{path:'wordbeast/congress-members.webp',captionEn:'She speaks in Congress.',captionZh:'她在國會發言。'}},
]}));

it('shows both approved variants under their shared congressman/congresswoman dictionary head',()=>{
 expect(approvedCurriculumCards('congressman','W005189').map(c=>c.learningItemId)).toEqual(['LI-LV4U02-V053']);
 expect(approvedCurriculumCards('congresswoman','W005189').map(c=>c.learningItemId)).toEqual(['LI-LV4U02-V054']);
 expect(approvedCurriculumCards('congressman/congresswoman','W005189').map(c=>c.learningItemId)).toEqual(['LI-LV4U02-V053','LI-LV4U02-V054']);
 expect(approvedWordIllustration('congressman/congresswoman','W005189')?.captionEn).toBe('He speaks in Congress.');
 expect(approvedCurriculumCards('congressman/congresswoman','W999999')).toEqual([]);
 expect(approvedCurriculumCards('congressman/unapproved','W005189')).toEqual([]);
});

it('keeps an approved secondary caption visible when it shares the primary image',()=>{
 const head='congressman/congresswoman',id='W005189',asset='/vocab-app/wordbeast/congress-members.webp?v=current';
 expect(approvedWordIllustration(head,id)?.captionEn).toBe('He speaks in Congress.');
 expect(additionalCurriculumPictures(head,id,asset).map(c=>c.learningItemId)).toEqual(['LI-LV4U02-V054']);
 expect(additionalCurriculumPictures(head,'W999999',asset)).toEqual([]);
});
