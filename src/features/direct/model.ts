import choiceOptions from './choiceOptions.json';
import { attachAcceptedAlternatives } from './acceptedAlternatives';
import { assessAnswer, normalizeAnswer, type AcceptedAlternative, type DirectAnswerOutcome } from './answerEvaluation';
export { assessAnswer, normalizeAnswer } from './answerEvaluation';
import unit2 from './curriculumUnit2.json';
import { applyU02PracticeRevision } from './lv3U02PracticeRevision';
import lv6Unit1 from './curriculumLV6Unit1.json';
import lv6Unit2 from './curriculumLV6Unit2.json';
import lv6Unit3 from './curriculumLV6Unit3.json';
import lv6Unit4 from './curriculumLV6Unit4.json';
import lv6Unit5 from './curriculumLV6Unit5.json';
import lv6Unit6 from './curriculumLV6Unit6.json';
import lv6Unit7 from './curriculumLV6Unit7.json';
import lv6Unit8 from './curriculumLV6Unit8.json';
import lv6Unit9 from './curriculumLV6Unit9.json';
import lv6Unit10 from './curriculumLV6Unit10.json';
import lv6Unit11 from './curriculumLV6Unit11.json';
import lv6Unit12 from './curriculumLV6Unit12.json';
import lv6Unit13 from './curriculumLV6Unit13.json';
import lv6Unit14 from './curriculumLV6Unit14.json';
import lv6Unit15 from './curriculumLV6Unit15.json';
import lv6Unit16 from './curriculumLV6Unit16.json';
import lv6Unit17 from './curriculumLV6Unit17.json';
import lv6Unit18 from './curriculumLV6Unit18.json';
import lv6Unit19 from './curriculumLV6Unit19.json';
import lv6Unit20 from './curriculumLV6Unit20.json';
import lv6Unit22 from './curriculumLV6Unit22.json';
import lv6Unit23 from './curriculumLV6Unit23.json';
import lv6Unit24 from './curriculumLV6Unit24.json';
import lv6Unit25 from './curriculumLV6Unit25.json';
import lv3Unit3 from './curriculumLV3Unit3.json';
import lv3Unit4 from './curriculumLV3Unit4.json';
import lv3Unit5 from './curriculumLV3Unit5.json';
import lv3Unit6 from './curriculumLV3Unit6.json';
import lv3Unit7 from './curriculumLV3Unit7.json';
import lv3Unit8 from './curriculumLV3Unit8.json';
import lv3Unit9 from './curriculumLV3Unit9.json';
import lv3Unit10 from './curriculumLV3Unit10.json';
import curriculum from './curriculum.json';
import lv4Unit1 from './curriculumLV4Unit1.json';
import lv4Unit2 from './curriculumLV4Unit2.json';
import lv4Unit3 from './curriculumLV4Unit3.json';
import lv4Unit4 from './curriculumLV4Unit4.json';
import lv4Unit5 from './curriculumLV4Unit5.json';
import lv4Unit6 from './curriculumLV4Unit6.json';
import lv4Unit7 from './curriculumLV4Unit7.json';
import lv4Unit8 from './curriculumLV4Unit8.json';
import lv4Unit9 from './curriculumLV4Unit9.json';
import lv4Unit10 from './curriculumLV4Unit10.json';
import lv4Unit11 from './curriculumLV4Unit11.json';
import lv4Unit12 from './curriculumLV4Unit12.json';
import lv4Unit17 from './curriculumLV4Unit17.json';
import lv4Unit18 from './curriculumLV4Unit18.json';
import lv4Unit19 from './curriculumLV4Unit19.json';
import lv4Unit20 from './curriculumLV4Unit20.json';
import lv4Unit13 from './curriculumLV4Unit13.json';
import lv4Unit14 from './curriculumLV4Unit14.json';
import lv4Unit15 from './curriculumLV4Unit15.json';
import lv4Unit16 from './curriculumLV4Unit16.json';
import lv4Unit21 from './curriculumLV4Unit21.json';
import lv4Unit22 from './curriculumLV4Unit22.json';
import lv4Unit23 from './curriculumLV4Unit23.json';
import lv4Unit24 from './curriculumLV4Unit24.json';
import lv5Unit1 from './curriculumLV5Unit1.json';
import lv5Unit3 from './curriculumLV5Unit3.json';
import lv5Unit4 from './curriculumLV5Unit4.json';
import lv5Unit5 from './curriculumLV5Unit5.json';
import lv5Unit6 from './curriculumLV5Unit6.json';
import lv5Unit7 from './curriculumLV5Unit7.json';
import lv5Unit8 from './curriculumLV5Unit8.json';
import lv5Unit9 from './curriculumLV5Unit9.json';
import lv5Unit10 from './curriculumLV5Unit10.json';
import lv5Unit11 from './curriculumLV5Unit11.json';
import lv5Unit12 from './curriculumLV5Unit12.json';
import lv5Unit13 from './curriculumLV5Unit13.json';
import lv5Unit14 from './curriculumLV5Unit14.json';
import lv5Unit15 from './curriculumLV5Unit15.json';
import lv5Unit16 from './curriculumLV5Unit16.json';
import lv5Unit18 from './curriculumLV5Unit18.json';
import lv5Unit22 from './curriculumLV5Unit22.json';
import lv5Unit25 from './curriculumLV5Unit25.json';
import lv1Unit16 from './curriculumLV1Unit16.json';
import lv1Unit17 from './curriculumLV1Unit17.json';
import lv1Unit18 from './curriculumLV1Unit18.json';
import lv1Unit19 from './curriculumLV1Unit19.json';
import lv1Unit20 from './curriculumLV1Unit20.json';
import lv1Unit21 from './curriculumLV1Unit21.json';
import lv2Unit27 from './curriculumLV2Unit27.json';
import lv2Unit28 from './curriculumLV2Unit28.json';
import lv2Unit29 from './curriculumLV2Unit29.json';
import lv2Unit30 from './curriculumLV2Unit30.json';
import lv2Unit31 from './curriculumLV2Unit31.json';
import lv2Unit32 from './curriculumLV2Unit32.json';
import lv2Unit33 from './curriculumLV2Unit33.json';
import lv2Unit34 from './curriculumLV2Unit34.json';
import lv2Unit35 from './curriculumLV2Unit35.json';
import lv2Unit36 from './curriculumLV2Unit36.json';
import lv2Unit37 from './curriculumLV2Unit37.json';
import lv2Unit38 from './curriculumLV2Unit38.json';
import lv2Unit39 from './curriculumLV2Unit39.json';
import lv2Unit40 from './curriculumLV2Unit40.json';
import lv2Unit41 from './curriculumLV2Unit41.json';
import lv2Unit42 from './curriculumLV2Unit42.json';
import lv2Unit43 from './curriculumLV2Unit43.json';
import lv2Unit44 from './curriculumLV2Unit44.json';
import lv2Unit45 from './curriculumLV2Unit45.json';
import lv2Unit46 from './curriculumLV2Unit46.json';
import lv2Unit47 from './curriculumLV2Unit47.json';
import lv2Unit48 from './curriculumLV2Unit48.json';
import lv2Unit49 from './curriculumLV2Unit49.json';
import lv2Unit50 from './curriculumLV2Unit50.json';
import lv3Unit11 from './curriculumLV3Unit11.json';
import lv3Unit13 from './curriculumLV3Unit13.json';
import lv3Unit14 from './curriculumLV3Unit14.json';
import lv3Unit15 from './curriculumLV3Unit15.json';
import lv3Unit16 from './curriculumLV3Unit16.json';
import lv3Unit17 from './curriculumLV3Unit17.json';
import lv3Unit19 from './curriculumLV3Unit19.json';
import lv3Unit20 from './curriculumLV3Unit20.json';
import lv3Unit21 from './curriculumLV3Unit21.json';
import lv3Unit22 from './curriculumLV3Unit22.json';
import { applyU22Reading } from './lv3U22Reading';
import lv3Unit23 from './curriculumLV3Unit23.json';
import { applyU23Reading } from './lv3U23Reading';
import lv3Unit24 from './curriculumLV3Unit24.json';
import questions from './questions.json';
import grammarQuestions from './grammarQuestions.json';
import practiceVariants from './practiceVariantsLV4Unit17.json';
import { catalogWordIds } from './groupWords';
import liveabcBasic from './liveabcBasic.json';
import lv3Unit12 from './curriculumLV3Unit12.json';
import lv3Unit18 from './curriculumLV3Unit18.json';
import lv6Unit21 from './curriculumLV6Unit21.json';

export { curriculum, questions };
export interface CurriculumIllustration { path: string; captionEn: string; captionZh: string }
export interface CurriculumUnit {
  templateId: string; revision: string; level: string; unit: number; name: string;
  items: LearningItem[]; questions: PracticeQuestion[];
  relatedNotes: { parentWord: string; word: string; meaningZh: string; officialWordId: string | null }[];
  deliveryMode?: 'text_only';
  bookId?: string; publisher?: string; volume?: string;
}
// Mapping fields are nullable across units; LV3's current JSON is not their schema.
export type LearningItem = Omit<(typeof curriculum.learningItems)[number], 'officialWordId' | 'officialSenseId'> & {
  officialWordId?: string | null; officialSenseId?: string | null;
  illustration?: CurriculumIllustration; parentWord?: string; level?: string; unit?: number;
  sourceRole?: string; printedLabel?: string; meaningSource?: string;
  // Trace for a runtime original-example revision; not source or release approval.
  revisionReviewRef?: string;
};

// Preserve the original textbook transcription in the curriculum model.
const diaryPatternId = 'LI-LV3U21-G012';

export function learningItemTitle(item?: LearningItem) {
  if (item?.learningItemId === diaryPatternId) return 'keep a diary（持續記日記）';
  return item?.displayWord ?? item?.pattern;
}

export function learningItemExplanation(item: LearningItem) {
  if (item.learningItemId === diaryPatternId) {
    return 'write a diary 也見於英語。若指寫一則日記，可用 write a diary entry。';
  }
  return item.explanationZh;
}

// Textbook units available in the app. LV3 units keep their numeric `unit` shortcut for existing callers.
export const curriculumUnits: CurriculumUnit[] = [
  { templateId: curriculum.template.templateId, revision: curriculum.template.revision, level: 'LV3', unit: 1, name: 'LV3 Unit 1', items: curriculum.learningItems as LearningItem[], questions: grammarQuestions, relatedNotes: [] },
  { templateId: unit2.template.templateId, revision: unit2.template.revision, level: 'LV3', unit: 2, name: 'LV3 Unit 2', items: (unit2.learningItems as LearningItem[]).map(applyU02PracticeRevision), questions: unit2.grammarQuestions, relatedNotes: [] },
  { templateId: lv3Unit3.template.templateId, revision: lv3Unit3.template.revision, level: 'LV3', unit: 3, name: lv3Unit3.template.title, items: lv3Unit3.learningItems as LearningItem[], questions: lv3Unit3.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit4.template.templateId, revision: lv3Unit4.template.revision, level: 'LV3', unit: 4, name: lv3Unit4.template.title, items: lv3Unit4.learningItems as LearningItem[], questions: lv3Unit4.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit5.template.templateId, revision: lv3Unit5.template.revision, level: 'LV3', unit: 5, name: lv3Unit5.template.title, items: lv3Unit5.learningItems as LearningItem[], questions: lv3Unit5.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit6.template.templateId, revision: lv3Unit6.template.revision, level: 'LV3', unit: 6, name: lv3Unit6.template.title, items: lv3Unit6.learningItems as LearningItem[], questions: lv3Unit6.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit7.template.templateId, revision: lv3Unit7.template.revision, level: 'LV3', unit: 7, name: lv3Unit7.template.title, items: lv3Unit7.learningItems as LearningItem[], questions: lv3Unit7.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit8.template.templateId, revision: lv3Unit8.template.revision, level: 'LV3', unit: 8, name: lv3Unit8.template.title, items: lv3Unit8.learningItems as LearningItem[], questions: lv3Unit8.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit9.template.templateId, revision: lv3Unit9.template.revision, level: 'LV3', unit: 9, name: lv3Unit9.template.title, items: lv3Unit9.learningItems as LearningItem[], questions: lv3Unit9.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit10.template.templateId, revision: lv3Unit10.template.revision, level: 'LV3', unit: 10, name: lv3Unit10.template.title, items: lv3Unit10.learningItems as LearningItem[], questions: lv3Unit10.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit1.template.templateId, revision: lv4Unit1.template.revision, level: 'LV4', unit: 1, name: lv4Unit1.template.title, items: lv4Unit1.learningItems as LearningItem[], questions: lv4Unit1.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit2.template.templateId, revision: lv4Unit2.template.revision, level: 'LV4', unit: 2, name: lv4Unit2.template.title, items: lv4Unit2.learningItems as LearningItem[], questions: lv4Unit2.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit3.template.templateId, revision: lv4Unit3.template.revision, level: 'LV4', unit: 3, name: lv4Unit3.template.title, items: lv4Unit3.learningItems as LearningItem[], questions: lv4Unit3.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit4.template.templateId, revision: lv4Unit4.template.revision, level: 'LV4', unit: 4, name: lv4Unit4.template.title, items: lv4Unit4.learningItems as LearningItem[], questions: lv4Unit4.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit5.template.templateId, revision: lv4Unit5.template.revision, level: 'LV4', unit: 5, name: lv4Unit5.template.title, items: lv4Unit5.learningItems as LearningItem[], questions: lv4Unit5.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit6.template.templateId, revision: lv4Unit6.template.revision, level: 'LV4', unit: 6, name: lv4Unit6.template.title, items: lv4Unit6.learningItems as LearningItem[], questions: lv4Unit6.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit7.template.templateId, revision: lv4Unit7.template.revision, level: 'LV4', unit: 7, name: lv4Unit7.template.title, items: lv4Unit7.learningItems as LearningItem[], questions: lv4Unit7.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit8.template.templateId, revision: lv4Unit8.template.revision, level: 'LV4', unit: 8, name: lv4Unit8.template.title, items: lv4Unit8.learningItems as LearningItem[], questions: lv4Unit8.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit9.template.templateId, revision: lv4Unit9.template.revision, level: 'LV4', unit: 9, name: lv4Unit9.template.title, items: lv4Unit9.learningItems as LearningItem[], questions: lv4Unit9.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit10.template.templateId, revision: lv4Unit10.template.revision, level: 'LV4', unit: 10, name: lv4Unit10.template.title, items: lv4Unit10.learningItems as LearningItem[], questions: lv4Unit10.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit11.template.templateId, revision: lv4Unit11.template.revision, level: 'LV4', unit: 11, name: lv4Unit11.template.title, items: lv4Unit11.learningItems as LearningItem[], questions: lv4Unit11.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit12.template.templateId, revision: lv4Unit12.template.revision, level: 'LV4', unit: 12, name: lv4Unit12.template.title, items: lv4Unit12.learningItems as LearningItem[], questions: lv4Unit12.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit13.template.templateId, revision: lv4Unit13.template.revision, level: 'LV4', unit: 13, name: lv4Unit13.template.title, items: lv4Unit13.learningItems as LearningItem[], questions: lv4Unit13.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit14.template.templateId, revision: lv4Unit14.template.revision, level: 'LV4', unit: 14, name: lv4Unit14.template.title, items: lv4Unit14.learningItems as LearningItem[], questions: lv4Unit14.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit15.template.templateId, revision: lv4Unit15.template.revision, level: 'LV4', unit: 15, name: lv4Unit15.template.title, items: lv4Unit15.learningItems as LearningItem[], questions: lv4Unit15.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit16.template.templateId, revision: lv4Unit16.template.revision, level: 'LV4', unit: 16, name: lv4Unit16.template.title, items: lv4Unit16.learningItems as LearningItem[], questions: lv4Unit16.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit17.template.templateId, revision: lv4Unit17.template.revision, level: 'LV4', unit: 17, name: lv4Unit17.template.title, items: lv4Unit17.learningItems as LearningItem[], questions: lv4Unit17.questions, relatedNotes: lv4Unit17.relatedNotes },
  { templateId: lv4Unit18.template.templateId, revision: lv4Unit18.template.revision, level: 'LV4', unit: 18, name: lv4Unit18.template.title, items: lv4Unit18.learningItems as LearningItem[], questions: lv4Unit18.questions, relatedNotes: lv4Unit18.relatedNotes },
  { templateId: lv4Unit19.template.templateId, revision: lv4Unit19.template.revision, level: 'LV4', unit: 19, name: lv4Unit19.template.title, items: lv4Unit19.learningItems as LearningItem[], questions: lv4Unit19.questions, relatedNotes: lv4Unit19.relatedNotes },
  { templateId: lv4Unit20.template.templateId, revision: lv4Unit20.template.revision, level: 'LV4', unit: 20, name: lv4Unit20.template.title, items: lv4Unit20.learningItems as LearningItem[], questions: lv4Unit20.questions, relatedNotes: lv4Unit20.relatedNotes },
  { templateId: lv4Unit21.template.templateId, revision: lv4Unit21.template.revision, level: 'LV4', unit: 21, name: lv4Unit21.template.title, items: lv4Unit21.learningItems as LearningItem[], questions: lv4Unit21.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit22.template.templateId, revision: lv4Unit22.template.revision, level: 'LV4', unit: 22, name: lv4Unit22.template.title, items: lv4Unit22.learningItems as LearningItem[], questions: lv4Unit22.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit23.template.templateId, revision: lv4Unit23.template.revision, level: 'LV4', unit: 23, name: lv4Unit23.template.title, items: lv4Unit23.learningItems as LearningItem[], questions: lv4Unit23.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv4Unit24.template.templateId, revision: lv4Unit24.template.revision, level: 'LV4', unit: 24, name: lv4Unit24.template.title, items: lv4Unit24.learningItems as LearningItem[], questions: lv4Unit24.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit1.template.templateId, revision: lv5Unit1.template.revision, level: 'LV5', unit: 1, name: lv5Unit1.template.title, items: lv5Unit1.learningItems as LearningItem[], questions: lv5Unit1.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit3.template.templateId, revision: lv5Unit3.template.revision, level: 'LV5', unit: 3, name: lv5Unit3.template.title, items: lv5Unit3.learningItems as LearningItem[], questions: lv5Unit3.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit4.template.templateId, revision: lv5Unit4.template.revision, level: 'LV5', unit: 4, name: lv5Unit4.template.title, items: lv5Unit4.learningItems as LearningItem[], questions: lv5Unit4.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit5.template.templateId, revision: lv5Unit5.template.revision, level: 'LV5', unit: 5, name: lv5Unit5.template.title, items: lv5Unit5.learningItems as LearningItem[], questions: lv5Unit5.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit6.template.templateId, revision: lv5Unit6.template.revision, level: 'LV5', unit: 6, name: lv5Unit6.template.title, items: lv5Unit6.learningItems as LearningItem[], questions: lv5Unit6.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit7.template.templateId, revision: lv5Unit7.template.revision, level: 'LV5', unit: 7, name: lv5Unit7.template.title, items: lv5Unit7.learningItems as LearningItem[], questions: lv5Unit7.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit8.template.templateId, revision: lv5Unit8.template.revision, level: 'LV5', unit: 8, name: lv5Unit8.template.title, items: lv5Unit8.learningItems as LearningItem[], questions: lv5Unit8.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit9.template.templateId, revision: lv5Unit9.template.revision, level: 'LV5', unit: 9, name: lv5Unit9.template.title, items: lv5Unit9.learningItems as LearningItem[], questions: lv5Unit9.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit10.template.templateId, revision: lv5Unit10.template.revision, level: 'LV5', unit: 10, name: lv5Unit10.template.title, items: lv5Unit10.learningItems as LearningItem[], questions: lv5Unit10.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit11.template.templateId, revision: lv5Unit11.template.revision, level: 'LV5', unit: 11, name: lv5Unit11.template.title, items: lv5Unit11.learningItems as LearningItem[], questions: lv5Unit11.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit12.template.templateId, revision: lv5Unit12.template.revision, level: 'LV5', unit: 12, name: lv5Unit12.template.title, items: lv5Unit12.learningItems as LearningItem[], questions: lv5Unit12.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit13.template.templateId, revision: lv5Unit13.template.revision, level: 'LV5', unit: 13, name: lv5Unit13.template.title, items: lv5Unit13.learningItems as LearningItem[], questions: lv5Unit13.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit14.template.templateId, revision: lv5Unit14.template.revision, level: 'LV5', unit: 14, name: lv5Unit14.template.title, items: lv5Unit14.learningItems as LearningItem[], questions: lv5Unit14.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit15.template.templateId, revision: lv5Unit15.template.revision, level: 'LV5', unit: 15, name: lv5Unit15.template.title, items: lv5Unit15.learningItems as LearningItem[], questions: lv5Unit15.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit16.template.templateId, revision: lv5Unit16.template.revision, level: 'LV5', unit: 16, name: lv5Unit16.template.title, items: lv5Unit16.learningItems as LearningItem[], questions: lv5Unit16.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit18.template.templateId, revision: lv5Unit18.template.revision, level: 'LV5', unit: 18, name: lv5Unit18.template.title, items: lv5Unit18.learningItems as LearningItem[], questions: lv5Unit18.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit22.template.templateId, revision: lv5Unit22.template.revision, level: 'LV5', unit: 22, name: lv5Unit22.template.title, items: lv5Unit22.learningItems as LearningItem[], questions: lv5Unit22.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv5Unit25.template.templateId, revision: lv5Unit25.template.revision, level: 'LV5', unit: 25, name: lv5Unit25.template.title, items: lv5Unit25.learningItems as LearningItem[], questions: lv5Unit25.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv1Unit16.template.templateId, revision: lv1Unit16.template.revision, level: 'LV1', unit: 16, name: lv1Unit16.template.title, items: lv1Unit16.learningItems as LearningItem[], questions: lv1Unit16.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv1Unit17.template.templateId, revision: lv1Unit17.template.revision, level: 'LV1', unit: 17, name: lv1Unit17.template.title, items: lv1Unit17.learningItems as LearningItem[], questions: lv1Unit17.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv1Unit18.template.templateId, revision: lv1Unit18.template.revision, level: 'LV1', unit: 18, name: lv1Unit18.template.title, items: lv1Unit18.learningItems as LearningItem[], questions: lv1Unit18.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv1Unit19.template.templateId, revision: lv1Unit19.template.revision, level: 'LV1', unit: 19, name: lv1Unit19.template.title, items: lv1Unit19.learningItems as LearningItem[], questions: lv1Unit19.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv1Unit20.template.templateId, revision: lv1Unit20.template.revision, level: 'LV1', unit: 20, name: lv1Unit20.template.title, items: lv1Unit20.learningItems as LearningItem[], questions: lv1Unit20.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv1Unit21.template.templateId, revision: lv1Unit21.template.revision, level: 'LV1', unit: 21, name: lv1Unit21.template.title, items: lv1Unit21.learningItems as LearningItem[], questions: lv1Unit21.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit27.template.templateId, revision: lv2Unit27.template.revision, level: 'LV2', unit: 27, name: lv2Unit27.template.title, items: lv2Unit27.learningItems as LearningItem[], questions: lv2Unit27.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit28.template.templateId, revision: lv2Unit28.template.revision, level: 'LV2', unit: 28, name: lv2Unit28.template.title, items: lv2Unit28.learningItems as LearningItem[], questions: lv2Unit28.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit29.template.templateId, revision: lv2Unit29.template.revision, level: 'LV2', unit: 29, name: lv2Unit29.template.title, items: lv2Unit29.learningItems as LearningItem[], questions: lv2Unit29.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit30.template.templateId, revision: lv2Unit30.template.revision, level: 'LV2', unit: 30, name: lv2Unit30.template.title, items: lv2Unit30.learningItems as LearningItem[], questions: lv2Unit30.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit31.template.templateId, revision: lv2Unit31.template.revision, level: 'LV2', unit: 31, name: lv2Unit31.template.title, items: lv2Unit31.learningItems as LearningItem[], questions: lv2Unit31.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit32.template.templateId, revision: lv2Unit32.template.revision, level: 'LV2', unit: 32, name: lv2Unit32.template.title, items: lv2Unit32.learningItems as LearningItem[], questions: lv2Unit32.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit33.template.templateId, revision: lv2Unit33.template.revision, level: 'LV2', unit: 33, name: lv2Unit33.template.title, items: lv2Unit33.learningItems as LearningItem[], questions: lv2Unit33.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit34.template.templateId, revision: lv2Unit34.template.revision, level: 'LV2', unit: 34, name: lv2Unit34.template.title, items: lv2Unit34.learningItems as LearningItem[], questions: lv2Unit34.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit35.template.templateId, revision: lv2Unit35.template.revision, level: 'LV2', unit: 35, name: lv2Unit35.template.title, items: lv2Unit35.learningItems as LearningItem[], questions: lv2Unit35.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit36.template.templateId, revision: lv2Unit36.template.revision, level: 'LV2', unit: 36, name: lv2Unit36.template.title, items: lv2Unit36.learningItems as LearningItem[], questions: lv2Unit36.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit37.template.templateId, revision: lv2Unit37.template.revision, level: 'LV2', unit: 37, name: lv2Unit37.template.title, items: lv2Unit37.learningItems as LearningItem[], questions: lv2Unit37.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit38.template.templateId, revision: lv2Unit38.template.revision, level: 'LV2', unit: 38, name: lv2Unit38.template.title, items: lv2Unit38.learningItems as LearningItem[], questions: lv2Unit38.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit39.template.templateId, revision: lv2Unit39.template.revision, level: 'LV2', unit: 39, name: lv2Unit39.template.title, items: lv2Unit39.learningItems as LearningItem[], questions: lv2Unit39.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit40.template.templateId, revision: lv2Unit40.template.revision, level: 'LV2', unit: 40, name: lv2Unit40.template.title, items: lv2Unit40.learningItems as LearningItem[], questions: lv2Unit40.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit41.template.templateId, revision: lv2Unit41.template.revision, level: 'LV2', unit: 41, name: lv2Unit41.template.title, items: lv2Unit41.learningItems as LearningItem[], questions: lv2Unit41.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit42.template.templateId, revision: lv2Unit42.template.revision, level: 'LV2', unit: 42, name: lv2Unit42.template.title, items: lv2Unit42.learningItems as LearningItem[], questions: lv2Unit42.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit43.template.templateId, revision: lv2Unit43.template.revision, level: 'LV2', unit: 43, name: lv2Unit43.template.title, items: lv2Unit43.learningItems as LearningItem[], questions: lv2Unit43.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit44.template.templateId, revision: lv2Unit44.template.revision, level: 'LV2', unit: 44, name: lv2Unit44.template.title, items: lv2Unit44.learningItems as LearningItem[], questions: lv2Unit44.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit45.template.templateId, revision: lv2Unit45.template.revision, level: 'LV2', unit: 45, name: lv2Unit45.template.title, items: lv2Unit45.learningItems as LearningItem[], questions: lv2Unit45.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit46.template.templateId, revision: lv2Unit46.template.revision, level: 'LV2', unit: 46, name: lv2Unit46.template.title, items: lv2Unit46.learningItems as LearningItem[], questions: lv2Unit46.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit47.template.templateId, revision: lv2Unit47.template.revision, level: 'LV2', unit: 47, name: lv2Unit47.template.title, items: lv2Unit47.learningItems as LearningItem[], questions: lv2Unit47.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit48.template.templateId, revision: lv2Unit48.template.revision, level: 'LV2', unit: 48, name: lv2Unit48.template.title, items: lv2Unit48.learningItems as LearningItem[], questions: lv2Unit48.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit49.template.templateId, revision: lv2Unit49.template.revision, level: 'LV2', unit: 49, name: lv2Unit49.template.title, items: lv2Unit49.learningItems as LearningItem[], questions: lv2Unit49.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv2Unit50.template.templateId, revision: lv2Unit50.template.revision, level: 'LV2', unit: 50, name: lv2Unit50.template.title, items: lv2Unit50.learningItems as LearningItem[], questions: lv2Unit50.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit11.template.templateId, revision: lv3Unit11.template.revision, level: 'LV3', unit: 11, name: lv3Unit11.template.title, items: lv3Unit11.learningItems as LearningItem[], questions: lv3Unit11.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit13.template.templateId, revision: lv3Unit13.template.revision, level: 'LV3', unit: 13, name: lv3Unit13.template.title, items: lv3Unit13.learningItems as LearningItem[], questions: lv3Unit13.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit14.template.templateId, revision: lv3Unit14.template.revision, level: 'LV3', unit: 14, name: lv3Unit14.template.title, items: lv3Unit14.learningItems as LearningItem[], questions: lv3Unit14.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit15.template.templateId, revision: lv3Unit15.template.revision, level: 'LV3', unit: 15, name: lv3Unit15.template.title, items: lv3Unit15.learningItems as LearningItem[], questions: lv3Unit15.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit16.template.templateId, revision: lv3Unit16.template.revision, level: 'LV3', unit: 16, name: lv3Unit16.template.title, items: lv3Unit16.learningItems as LearningItem[], questions: lv3Unit16.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit17.template.templateId, revision: lv3Unit17.template.revision, level: 'LV3', unit: 17, name: lv3Unit17.template.title, items: lv3Unit17.learningItems as LearningItem[], questions: lv3Unit17.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit19.template.templateId, revision: lv3Unit19.template.revision, level: 'LV3', unit: 19, name: lv3Unit19.template.title, items: lv3Unit19.learningItems as LearningItem[], questions: lv3Unit19.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit20.template.templateId, revision: lv3Unit20.template.revision, level: 'LV3', unit: 20, name: lv3Unit20.template.title, items: lv3Unit20.learningItems as LearningItem[], questions: lv3Unit20.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit21.template.templateId, revision: lv3Unit21.template.revision, level: 'LV3', unit: 21, name: lv3Unit21.template.title, items: lv3Unit21.learningItems as LearningItem[], questions: lv3Unit21.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit22.template.templateId, revision: lv3Unit22.template.revision, level: 'LV3', unit: 22, name: lv3Unit22.template.title, items: (lv3Unit22.learningItems as LearningItem[]).map(applyU22Reading), questions: lv3Unit22.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit23.template.templateId, revision: lv3Unit23.template.revision, level: 'LV3', unit: 23, name: lv3Unit23.template.title, items: (lv3Unit23.learningItems as LearningItem[]).map(applyU23Reading), questions: lv3Unit23.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv3Unit24.template.templateId, revision: lv3Unit24.template.revision, level: 'LV3', unit: 24, name: lv3Unit24.template.title, items: lv3Unit24.learningItems as LearningItem[], questions: lv3Unit24.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit1.template.templateId, revision: lv6Unit1.template.revision, level: 'LV6', unit: 1, name: lv6Unit1.template.title, items: lv6Unit1.learningItems as LearningItem[], questions: lv6Unit1.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit2.template.templateId, revision: lv6Unit2.template.revision, level: 'LV6', unit: 2, name: lv6Unit2.template.title, items: lv6Unit2.learningItems as LearningItem[], questions: lv6Unit2.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit3.template.templateId, revision: lv6Unit3.template.revision, level: 'LV6', unit: 3, name: lv6Unit3.template.title, items: lv6Unit3.learningItems as LearningItem[], questions: lv6Unit3.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit4.template.templateId, revision: lv6Unit4.template.revision, level: 'LV6', unit: 4, name: lv6Unit4.template.title, items: lv6Unit4.learningItems as LearningItem[], questions: lv6Unit4.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit5.template.templateId, revision: lv6Unit5.template.revision, level: 'LV6', unit: 5, name: lv6Unit5.template.title, items: lv6Unit5.learningItems as LearningItem[], questions: lv6Unit5.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit6.template.templateId, revision: lv6Unit6.template.revision, level: 'LV6', unit: 6, name: lv6Unit6.template.title, items: lv6Unit6.learningItems as LearningItem[], questions: lv6Unit6.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit7.template.templateId, revision: lv6Unit7.template.revision, level: 'LV6', unit: 7, name: lv6Unit7.template.title, items: lv6Unit7.learningItems as LearningItem[], questions: lv6Unit7.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit8.template.templateId, revision: lv6Unit8.template.revision, level: 'LV6', unit: 8, name: lv6Unit8.template.title, items: lv6Unit8.learningItems as LearningItem[], questions: lv6Unit8.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit9.template.templateId, revision: lv6Unit9.template.revision, level: 'LV6', unit: 9, name: lv6Unit9.template.title, items: lv6Unit9.learningItems as LearningItem[], questions: lv6Unit9.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit10.template.templateId, revision: lv6Unit10.template.revision, level: 'LV6', unit: 10, name: lv6Unit10.template.title, items: lv6Unit10.learningItems as LearningItem[], questions: lv6Unit10.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit11.template.templateId, revision: lv6Unit11.template.revision, level: 'LV6', unit: 11, name: lv6Unit11.template.title, items: lv6Unit11.learningItems as LearningItem[], questions: lv6Unit11.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit12.template.templateId, revision: lv6Unit12.template.revision, level: 'LV6', unit: 12, name: lv6Unit12.template.title, items: lv6Unit12.learningItems as LearningItem[], questions: lv6Unit12.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit13.template.templateId, revision: lv6Unit13.template.revision, level: 'LV6', unit: 13, name: lv6Unit13.template.title, items: lv6Unit13.learningItems as LearningItem[], questions: lv6Unit13.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit14.template.templateId, revision: lv6Unit14.template.revision, level: 'LV6', unit: 14, name: lv6Unit14.template.title, items: lv6Unit14.learningItems as LearningItem[], questions: lv6Unit14.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit15.template.templateId, revision: lv6Unit15.template.revision, level: 'LV6', unit: 15, name: lv6Unit15.template.title, items: lv6Unit15.learningItems as LearningItem[], questions: lv6Unit15.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit16.template.templateId, revision: lv6Unit16.template.revision, level: 'LV6', unit: 16, name: lv6Unit16.template.title, items: lv6Unit16.learningItems as LearningItem[], questions: lv6Unit16.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit17.template.templateId, revision: lv6Unit17.template.revision, level: 'LV6', unit: 17, name: lv6Unit17.template.title, items: lv6Unit17.learningItems as LearningItem[], questions: lv6Unit17.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit18.template.templateId, revision: lv6Unit18.template.revision, level: 'LV6', unit: 18, name: lv6Unit18.template.title, items: lv6Unit18.learningItems as LearningItem[], questions: lv6Unit18.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit19.template.templateId, revision: lv6Unit19.template.revision, level: 'LV6', unit: 19, name: lv6Unit19.template.title, items: lv6Unit19.learningItems as LearningItem[], questions: lv6Unit19.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit20.template.templateId, revision: lv6Unit20.template.revision, level: 'LV6', unit: 20, name: lv6Unit20.template.title, items: lv6Unit20.learningItems as LearningItem[], questions: lv6Unit20.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit22.template.templateId, revision: lv6Unit22.template.revision, level: 'LV6', unit: 22, name: lv6Unit22.template.title, items: lv6Unit22.learningItems as LearningItem[], questions: lv6Unit22.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit23.template.templateId, revision: lv6Unit23.template.revision, level: 'LV6', unit: 23, name: lv6Unit23.template.title, items: lv6Unit23.learningItems as LearningItem[], questions: lv6Unit23.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit24.template.templateId, revision: lv6Unit24.template.revision, level: 'LV6', unit: 24, name: lv6Unit24.template.title, items: lv6Unit24.learningItems as LearningItem[], questions: lv6Unit24.questions, relatedNotes: [], deliveryMode: 'text_only' },
  { templateId: lv6Unit25.template.templateId, revision: lv6Unit25.template.revision, level: 'LV6', unit: 25, name: lv6Unit25.template.title, items: lv6Unit25.learningItems as LearningItem[], questions: lv6Unit25.questions, relatedNotes: [], deliveryMode: 'text_only' },
];
// Append without changing existing Ivy template order or numeric shortcuts.
curriculumUnits.push(...liveabcBasic as CurriculumUnit[]);
// Append accepted source recoveries so all former template indices stay stable.
for (const pack of [lv3Unit12, lv3Unit18, lv6Unit21]) {
  curriculumUnits.push({ templateId: pack.template.templateId, revision: pack.template.revision,
    level: pack.template.level, unit: pack.template.unit, name: pack.template.title,
    items: pack.learningItems as LearningItem[], questions: [], relatedNotes: [], deliveryMode: 'text_only' });
}
export type UnitKey = number | string;
export function findUnit(key: UnitKey, level?: string): CurriculumUnit | undefined {
  return typeof key === 'string' ? curriculumUnits.find(u => u.templateId === key) : curriculumUnits.find(u => u.level === (level ?? 'LV3') && u.unit === key);
}
export const unitsForLevel = (level: string) => curriculumUnits.filter(u => u.level === level);
export const learningItems: LearningItem[] = curriculumUnits.flatMap(u => u.items);
export const unitItems = (unit: UnitKey, level?: string): LearningItem[] => findUnit(unit, level)?.items ?? [];
export const REVISION = '20260912-1';
export interface PracticeQuestion {
  questionId: string; learningItemId?: string; sourceType: string; targetWord: string; targetMeaningZh: string;
  stem: string; options: {id:string;text:string;rationaleZh:string;meaningZh?:string}[]; answer: string;
  sentenceEn?: string; sentenceZh?: string; answerForms?: string[]; acceptedAlternatives?: AcceptedAlternative[];
}
// Units that ship their own cloze/choice questions (LV4 Unit 17) are used as-is; LV3 cloze questions are derived from items.
const packagedQuestionItems = new Set(curriculumUnits.flatMap(u => u.questions.filter(q => !q.options.length).map(q => q.learningItemId)));
export const allQuestions: PracticeQuestion[] = [
  ...questions, ...curriculumUnits.flatMap(u => u.questions),
  ...learningItems.filter(i => i.kind === 'vocabulary' && i.originalExample && !packagedQuestionItems.has(i.learningItemId)).map(i => ({
    questionId: `CLOZE-${i.originalExample!.workExampleId}`, learningItemId:i.learningItemId,
    sourceType:'original_target_word_cloze', targetWord:i.displayWord!, targetMeaningZh:i.targetMeaningZh!,
    stem:i.originalExample!.blankSentence, options:[], answer:i.originalExample!.answer,
    sentenceEn:i.originalExample!.sentenceEn, sentenceZh:i.originalExample!.sentenceZh,
  })),
];
// Boolean compatibility for existing consumers; saved attempts also retain the three-state outcome.
export const isCorrectAnswer = (q: PracticeQuestion, value: string) => assessAnswer(q, value) !== 'incorrect';
export function acceptsChoice(q: PracticeQuestion, value: string | undefined) {
  return typeof value === 'string' && (q.options.length ? q.options.some(o=>o.id===value) : value.trim().length>0 && value.length<=120);
}
export interface CustomGroup { id: string; name: string; itemIds: string[]; wordIds?: string[]; templateId: string | null; templateRevision: string | null; updatedAt: number }
export interface DirectSession { id: string; questionIds: string[]; index: number; choices: Record<string, string>; lookups: Record<string, string[]>; startedAt: number; updatedAt: number; revision: string; title?: string; groupId?: string; scopeQuestionIds?: string[] }
export interface DirectAttempt { id: string; sessionId: string; questionId: string; revision: string; choice: string; correct: boolean; answerOutcome?: DirectAnswerOutcome; alternativeReviewRef?: string; firstAttempt: boolean; hintUsed: boolean; lookedUpWords: string[]; answeredAt: number; schedulingApplied: false; houseGrowth?: import('../../db/types').HouseGrowthEvidence }
export function templateGroup(unit: UnitKey = 1, level?: string): CustomGroup {
  const u = findUnit(unit, level);
  if (!u) throw new Error('找不到這個教材單元');
  return { id: crypto.randomUUID(), name: u.name, itemIds: u.items.map(i => i.learningItemId), templateId: u.templateId, templateRevision: u.revision, updatedAt: Date.now() };
}
export function validGroup(g: CustomGroup): boolean {
  return !!g && typeof g.id === 'string' && !!g.id && typeof g.name === 'string' && !!g.name.trim() && Number.isFinite(g.updatedAt) && Array.isArray(g.itemIds) && new Set(g.itemIds).size === g.itemIds.length && g.itemIds.every(id => learningItems.some(i => i.learningItemId === id))
    && (g.wordIds === undefined || Array.isArray(g.wordIds) && g.wordIds.length <= 7000 && new Set(g.wordIds).size === g.wordIds.length && g.wordIds.every(id => catalogWordIds.has(id)));
}
export function wrongQuestionIds(attempts: DirectAttempt[]): string[] {
  const latest = new Map<string, DirectAttempt>();
  for (const a of [...attempts].sort((a,b) => a.answeredAt-b.answeredAt)) latest.set(canonicalQuestionId(a.questionId),a);
  const wrong = new Set([...latest.values()].filter(a => !a.correct).map(a => a.questionId));
  return practiceQuestions.filter(q => wrong.has(q.questionId)).map(q => q.questionId);
}

export type PracticeMode = 'basic' | 'advanced';
export const BASIC_PREFIX = 'CHOICE-';
export function questionForMode(id: string, mode: PracticeMode) {
  const base = id.startsWith(BASIC_PREFIX) ? id.slice(BASIC_PREFIX.length) : id;
  return mode === 'basic' && base.startsWith('CLOZE-') ? BASIC_PREFIX + base : base;
}
// Original IDs remain the spelling records; recognition uses independent IDs.
export const choiceQuestions: PracticeQuestion[] = allQuestions.filter(q => !q.options.length && q.questionId in choiceOptions).map(q => {
  const entries = choiceOptions[q.questionId as keyof typeof choiceOptions];
  const options = entries.map((o, index) => ({id: 'ABCD'[index], text: o.text, meaningZh: o.meaningZh, rationaleZh: o.text + '：' + o.meaningZh}));
  return {...q, questionId: BASIC_PREFIX + q.questionId, learningItemId: undefined, sourceType: 'original_target_word_choice', options, answer: options.find(o => normalizeAnswer(o.text) === normalizeAnswer(q.answer))!.id};
});
// Additive, immutable IDs keep saved sessions and old explanations readable.
const originalPracticeQuestions = [...allQuestions, ...choiceQuestions];
export const variantQuestions: PracticeQuestion[] = practiceVariants.flatMap((v, index) => {
  const original = originalPracticeQuestions.find(q => q.questionId === v.baseQuestionId)!;
  const originalChoice = originalPracticeQuestions.find(q => q.questionId === BASIC_PREFIX + v.baseQuestionId)!;
  const cloze: PracticeQuestion = { ...original, ...v, sourceType: 'practice_context_cloze', options: [] };
  const offset = (index % 2 + 1) % originalChoice.options.length;
  const entries = [...originalChoice.options.slice(offset), ...originalChoice.options.slice(0, offset)];
  const options = entries.map((o, i) => ({
    id: 'ABCD'[i], text: o.text, meaningZh: o.meaningZh,
    rationaleZh: o.id === originalChoice.answer ? `${v.targetWord}：${v.targetMeaningZh}。${v.sentenceZh}`
      : o.rationaleZh.replace('不符合本題指定字義', '不符合本句情境'),
  }));
  return [cloze, { ...cloze, questionId: BASIC_PREFIX + v.questionId, learningItemId: undefined,
    sourceType: 'practice_context_choice', options, answer: options.find(o => o.text === v.answer)!.id }];
});
export const practiceQuestions = [...originalPracticeQuestions, ...variantQuestions].map(q => attachAcceptedAlternatives(q));
const variantBases = new Map(practiceVariants.map(v => [v.questionId, v.baseQuestionId]));
/** A vocabulary target has multiple contexts; recognition and spelling remain distinct. */
export function canonicalQuestionId(id: string): string {
  const basic = id.startsWith(BASIC_PREFIX);
  const base = basic ? id.slice(BASIC_PREFIX.length) : id;
  return (basic ? BASIC_PREFIX : '') + (variantBases.get(base) ?? base);
}
export function firstTargetAttempts(attempts: DirectAttempt[]): DirectAttempt[] {
  const first = new Map<string, DirectAttempt>();
  for (const a of [...attempts].sort((a, b) => a.answeredAt - b.answeredAt)) {
    const key = canonicalQuestionId(a.questionId);
    if (!first.has(key)) first.set(key, a);
  }
  return [...first.values()];
}
export function selectPracticeVariant(id: string, attempts: DirectAttempt[], random = Math.random): string {
  const basic = id.startsWith(BASIC_PREFIX);
  const base = questionForMode(canonicalQuestionId(id), 'advanced');
  const variants = practiceVariants.filter(v => v.baseQuestionId === base).map(v => v.questionId);
  if (!variants.length) return id;
  // Context exposure spans both modes; mode switching itself keeps the current sentence.
  const history = attempts.filter(a => questionForMode(canonicalQuestionId(a.questionId), 'advanced') === base)
    .sort((a, b) => a.answeredAt - b.answeredAt);
  const last = history.at(-1);
  const lastId = last && questionForMode(last.questionId, 'advanced');
  const counts = new Map<string, number>();
  for (const a of history) {
    const key = questionForMode(a.questionId, 'advanced');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const candidates = variants.filter(v => v !== lastId);
  const least = Math.min(...candidates.map(v => counts.get(v) ?? 0));
  const unused = candidates.filter(v => (counts.get(v) ?? 0) === least);
  return questionForMode(unused[Math.floor(random() * unused.length)], basic ? 'basic' : 'advanced');
}
export function sessionMode(s: DirectSession): PracticeMode {
  return s.questionIds.some(id => id.startsWith('CLOZE-')) ? 'advanced' : 'basic';
}
