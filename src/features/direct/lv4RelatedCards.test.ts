import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proofU24 from '../../../docs/issue60/w1/lv4-u24-related-cards.json';
import proofU23 from '../../../docs/issue60/w1/lv4-u23-related-cards.json';
import proofU22 from '../../../docs/issue60/w1/lv4-u22-related-cards.json';
import proofU21 from '../../../docs/issue60/w1/lv4-u21-related-cards.json';
import proofU16 from '../../../docs/issue60/w1/lv4-u16-related-cards.json';
import proofU15 from '../../../docs/issue60/w1/lv4-u15-related-cards.json';
import proofU14 from '../../../docs/issue60/w1/lv4-u14-related-cards.json';
import proofU13 from '../../../docs/issue60/w1/lv4-u13-related-cards.json';
import proofU12 from '../../../docs/issue60/w1/lv4-u12-related-cards.json';
import proofU11 from '../../../docs/issue60/w1/lv4-u11-related-cards.json';
import proofU10 from '../../../docs/issue60/w1/lv4-u10-related-cards.json';
import proofU09 from '../../../docs/issue60/w1/lv4-u09-related-cards.json';
import proofU08 from '../../../docs/issue60/w1/lv4-u08-related-cards.json';
import proofU07 from '../../../docs/issue60/w1/lv4-u07-related-cards.json';
import proofU06 from '../../../docs/issue60/w1/lv4-u06-related-cards.json';
import proofU05 from '../../../docs/issue60/w1/lv4-u05-related-cards.json';
import proofU04 from '../../../docs/issue60/w1/lv4-u04-related-cards.json';
import proofU03 from '../../../docs/issue60/w1/lv4-u03-related-cards.json';
import proofU02 from '../../../docs/issue60/w1/lv4-u02-related-cards.json';
import proofU01 from '../../../docs/issue60/w1/lv4-u01-related-cards.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeNotwithstandingPracticeIds, beforeSharedAdjectivePracticeIds, beforeCardsU01Text, beforeCardsU02Text, beforeCardsU03Text, beforeCardsU04Text, beforeCardsU05Text, beforeCardsU06Text, beforeCardsU07Text, beforeCardsU08Text, beforeCardsU09Text, beforeCardsU10Text, beforeCardsU11Text, beforeCardsU12Text, beforeCardsU13Text, beforeCardsU14Text, beforeCardsU15Text, beforeCardsU16Text, beforeCardsU21Text, beforeCardsU22Text, beforeCardsU23Text, beforeCardsU24Text, beforeReuseU23Text, beforeReuseU23PracticeIds, beforeReuseU22Text, beforeReuseU22PracticeIds, beforeReuseU21Text, beforeReuseU21PracticeIds, beforeReuseU16Text, beforeReuseU16PracticeIds, beforeAliasesU14Text, beforeBritishU13Text, beforePluralU05Text, beforePluralU05PracticeIds, beforePluralU12Text, beforePluralU12PracticeIds, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const read = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const entriesU01 = [
  ['W006121', 'info', 'n.', 'information 的縮寫：消息；資料', 'LI-LV4U01-V050', 1, 'information'],
  ['W006122', 'illuminating', 'adj.', '有啟發性的', 'LI-LV4U01-V052', 1, 'informative'],
  ['W006123', 'inspiring', 'adj.', '激勵人心的', 'LI-LV4U01-V053', 1, 'informative'],
  ['W006124', 'frugality', 'n.', '節儉', 'LI-LV4U01-V054', 2, 'economy'],
  ['W006125', 'frugal', 'adj.', '節省的', 'LI-LV4U01-V055', 2, 'economical'],
  ['W006126', 'evidently', 'adv.', '明顯地', 'LI-LV4U01-V056', 3, 'evident'],
  ['W006127', 'established', 'adj.', '名聲穩固的', 'LI-LV4U01-V059', 3, 'establish'],
  ['W006128', 'excluding', 'prep.', '不包括（= exclusive of）', 'LI-LV4U01-V063', 3, 'including'],
  ['W006129', 'conducive', 'adj.', '有益的', 'LI-LV4U01-V071', 5, 'researcher'],
  ['W006130', 'mentally', 'adv.', '心理上', 'LI-LV4U01-V073', 6, 'physically'],
  ['W006131', 'laborer', 'n.', '勞動者', 'LI-LV4U01-V079', 7, 'labor'],
  ['W006132', 'toil', 'n./vi.', '辛苦工作；苦幹', 'LI-LV4U01-V081', 7, 'labor'],
  ['W006133', 'prolific', 'adj.', '多產的', 'LI-LV4U01-V092', 8, 'productive'],
  ['W006134', 'acquired', 'adj.', '後天習得的；後天獲得的', 'LI-LV4U01-V095', 8, 'acquire'],
  ['W006135', 'merely', 'adv.', '僅僅', 'LI-LV4U01-V096', 8, 'mere'],
  ['W006136', 'convincing', 'adj.', '使人信服的', 'LI-LV4U01-V097', 9, 'persuasive'],
] as const;
const entriesU02 = [
  ['W006138', 'observance', 'n.', '遵守；慶祝', 'LI-LV4U02-V049', 11, 'observation'],
  ['W006139', 'proceedings', 'n.', '（一系列的）活動／事件；會議紀錄（皆用複數）', 'LI-LV4U02-V051', 11, 'proceed'],
  ['W006140', 'proceeds', 'n.', '收益（複數）', 'LI-LV4U02-V052', 11, 'proceed'],
  ['W006145', 'publishing', 'n.', '出版業', 'LI-LV4U02-V074', 14, 'publish'],
  ['W006146', 'alcoholism', 'n.', '酗酒', 'LI-LV4U02-V076', 14, 'aspect'],
  ['W006147', 'outdistance', 'vt.', '超越', 'LI-LV4U02-V077', 14, 'aspect'],
  ['W006148', 'advertising', 'n.', '廣告', 'LI-LV4U02-V080', 15, 'publicity'],
  ['W006149', 'writings', 'n.', '（文學）作品（複數）', 'LI-LV4U02-V081', 15, 'literature'],
  ['W006150', 'consistency', 'n.', '一致', 'LI-LV4U02-V084', 16, 'consistent'],
  ['W006151', 'consistently', 'adv.', '一致地；一向', 'LI-LV4U02-V085', 16, 'consistent'],
  ['W006152', 'inconsistent', 'adj.', '不一致的', 'LI-LV4U02-V086', 16, 'consistent'],
  ['W006153', 'self-confidence', 'n.', '自信', 'LI-LV4U02-V092', 17, 'assurance'],
  ['W006155', 'contributor', 'n.', '捐助者；投稿人', 'LI-LV4U02-V102', 18, 'contribute'],
  ['W006156', 'broker', 'n.', '經紀人；掮客', 'LI-LV4U02-V103', 18, 'agent'],
  ['W006157', 'mildew', 'n.', '黴', 'LI-LV4U02-V118', 20, 'atmosphere'],
  ['W006158', 'immeasurable', 'adj.', '無法測量的', 'LI-LV4U02-V123', 21, 'measurable'],
  ['W006159', 'occasionally', 'adv.', '偶爾', 'LI-LV4U02-V125', 21, 'occasional'],
  ['W006160', 'irregular', 'adj.', '不常的', 'LI-LV4U02-V126', 21, 'occasional'],
] as const;

const entriesU03 = [
  ['W006164', 'nervousness', 'n.', '緊張', 'LI-LV4U03-V059', 24, 'tension'],
  ['W006165', 'doomed', 'adj.', '注定滅亡的', 'LI-LV4U03-V060', 24, 'nuclear'],
  ['W006166', 'unusual', 'adj.', '非凡的', 'LI-LV4U03-V073', 27, 'remarkable'],
  ['W006167', 'nonetheless', 'adv.', '但是', 'LI-LV4U03-V076', 28, 'nevertheless'],
  ['W006168', 'misunderstanding', 'n.', '誤會', 'LI-LV4U03-V078', 28, 'misunderstand'],
  ['W006169', 'understanding', 'n./adj.', '理解力；善解人意的', 'LI-LV4U03-V080', 28, 'misunderstand'],
  ['W006170', 'annually', 'adv.', '每年', 'LI-LV4U03-V085', 28, 'annual'],
  ['W006171', 'disappointing', 'adj.', '令人失望的', 'LI-LV4U03-V095', 30, 'disappoint'],
  ['W006172', 'disappointed', 'adj.', '感到失望的', 'LI-LV4U03-V096', 30, 'disappoint'],
  ['W006173', 'accidentally', 'adv.', '無意間', 'LI-LV4U03-V100', 31, 'accidental'],
  ['W006174', 'unexpected', 'adj.', '意料不到的', 'LI-LV4U03-V101', 31, 'accidental'],
  ['W006175', 'determined', 'adj.', '有決心的', 'LI-LV4U03-V102', 31, 'ambitious'],
  ['W006176', 'motivated', 'adj.', '有動機的；積極的', 'LI-LV4U03-V103', 31, 'ambitious'],
] as const;

const entriesU04 = [
  ['W006180', 'basically', 'adv.', '基本上', 'LI-LV4U04-V057', 34, 'essentially'],
  ['W006181', 'fundamentally', 'adv.', '基本上', 'LI-LV4U04-V058', 34, 'essentially'],
  ['W006182', 'adept', 'adj.', '熟練的', 'LI-LV4U04-V065', 34, 'accomplished'],
  ['W006183', 'proficient', 'adj.', '精通的', 'LI-LV4U04-V066', 34, 'accomplished'],
  ['W006184', 'intentionally', 'adv.', '有意地；故意地', 'LI-LV4U04-V069', 35, 'intention'],
  ['W006185', 'submerge', 'vi.', '沉入', 'LI-LV4U04-V071', 35, 'emerge'],
  ['W006186', 'thinker', 'n.', '思想家', 'LI-LV4U04-V079', 36, 'philosopher'],
  ['W006187', 'introverted', 'adj.', '內向的', 'LI-LV4U04-V083', 36, 'contrast'],
  ['W006188', 'extroverted', 'adj.', '外向的', 'LI-LV4U04-V084', 36, 'contrast'],
  ['W006189', 'companionship', 'n.', '友誼（不可數）', 'LI-LV4U04-V086', 37, 'companion'],
  ['W006190', 'schoolwork', 'n.', '課堂作業', 'LI-LV4U04-V090', 38, 'assignment'],
  ['W006191', 'cadet', 'n.', '軍校生', 'LI-LV4U04-V093', 38, 'assign'],
  ['W006192', 'preservative', 'adj./n.', '防腐的；保存的；防腐劑', 'LI-LV4U04-V095', 39, 'preservation'],
  ['W006193', 'pastor', 'n.', '牧師', 'LI-LV4U04-V121', 42, 'minister'],
  ['W006194', 'potentially', 'adv.', '潛在地', 'LI-LV4U04-V122', 42, 'potential'],
] as const;

const entriesU05 = [
  ['W006200', 'occupied', 'adj.', '忙碌的', 'LI-LV4U05-V047', 43, 'occupy'],
  ['W006201', 'occupational', 'adj.', '職業的', 'LI-LV4U05-V049', 43, 'occupation'],
  ['W006202', 'estimation', 'n.', '評價；預算', 'LI-LV4U05-V054', 44, 'estimate'],
  ['W006203', 'tardiness', 'n.', '遲到', 'LI-LV4U05-V061', 45, 'consequence'],
  ['W006205', 'elimination', 'n.', '殲滅；淘汰', 'LI-LV4U05-V071', 46, 'eliminate'],
  ['W006206', 'eradicate', 'vt.', '連根拔除；剷除', 'LI-LV4U05-V072', 46, 'eliminate'],
  ['W006207', 'annihilate', 'vt.', '殲滅', 'LI-LV4U05-V073', 46, 'eliminate'],
  ['W006208', 'formulation', 'n.', '構想；規畫', 'LI-LV4U05-V075', 47, 'formula'],
  ['W006209', 'instructive', 'adj.', '有教育性的；有益的', 'LI-LV4U05-V077', 47, 'instruct'],
  ['W006210', 'lastly', 'adv.', '最後', 'LI-LV4U05-V082', 47, 'eventually'],
  ['W006211', 'demo', 'n.', '試聽帶；示範（是 demonstration 的簡寫）', 'LI-LV4U05-V084', 48, 'demonstration'],
  ['W006212', 'adequately', 'adv.', '充分地；適當地', 'LI-LV4U05-V087', 48, 'adequate'],
  ['W006213', 'insufficient', 'adj.', '不充分的；不勝任的', 'LI-LV4U05-V089', 48, 'inadequate'],
  ['W006214', 'slightly', 'adv.', '輕微地；稍微；好些', 'LI-LV4U05-V090', 48, 'slight'],
  ['W006215', 'contender', 'n.', '競爭者', 'LI-LV4U05-V095', 49, 'candidate'],
  ['W006216', 'unsuitable', 'adj.', '不合適的', 'LI-LV4U05-V102', 50, 'inappropriate'],
  ['W006217', 'emphatic', 'adj.', '強調的', 'LI-LV4U05-V110', 50, 'emphasis'],
  ['W006218', 'insecure', 'adj.', '不安全的', 'LI-LV4U05-V116', 51, 'secure'],
  ['W006219', 'poacher', 'n.', '盜獵者', 'LI-LV4U05-V117', 51, 'secure'],
  ['W006220', 'incredibly', 'adv.', '難以置信地；極為', 'LI-LV4U05-V128', 52, 'incredible'],
  ['W006221', 'unbelievable', 'adj.', '難以置信的', 'LI-LV4U05-V129', 52, 'incredible'],
  ['W006222', 'relevance', 'n.', '相關性（不可數，亦與介詞 to 並用）', 'LI-LV4U05-V131', 53, 'relevant'],
  ['W006223', 'irrelevant', 'adj.', '無關的（亦與介詞 to 並用）', 'LI-LV4U05-V132', 53, 'relevant'],
  ['W006224', 'tug-of-war', 'n.', '拔河比賽', 'LI-LV4U05-V134', 53, 'despite'],
] as const;

const entriesU06 = [
  ['W006227', 'intensively', 'adv.', '密集地', 'LI-LV4U06-V060', 56, 'intensive'],
  ['W006228', 'concentrated', 'adj.', '集中的', 'LI-LV4U06-V061', 56, 'intensive'],
  ['W006229', 'competitiveness', 'n.', '競爭力', 'LI-LV4U06-V065', 56, 'competitive'],
  ['W006230', 'environmentalist', 'n.', '環保人士', 'LI-LV4U06-V079', 58, 'critical'],
  ['W006231', 'faultfinder', 'n.', '吹毛求疵者', 'LI-LV4U06-V081', 58, 'critic'],
  ['W006232', 'mainly', 'adv.', '主要地', 'LI-LV4U06-V083', 59, 'largely'],
  ['W006233', 'dedicated', 'adj.', '奉獻的', 'LI-LV4U06-V087', 59, 'committed'],
  ['W006234', 'uncommitted', 'adj.', '未承諾的', 'LI-LV4U06-V088', 59, 'committed'],
  ['W006235', 'furnishings', 'n.', '傢俱、窗簾等裝飾物件（恆用複數）', 'LI-LV4U06-V092', 60, 'furnish'],
  ['W006236', 'furnished', 'adj.', '含有傢俱的', 'LI-LV4U06-V093', 60, 'furnish'],
  ['W006237', 'debtor', 'n.', '債務人', 'LI-LV4U06-V100', 63, 'possession'],
  ['W006238', 'intellectually', 'adv.', '智力上', 'LI-LV4U06-V101', 63, 'intellectual'],
  ['W006239', 'resolute', 'adj.', '堅決的；堅毅的', 'LI-LV4U06-V106', 64, 'resolve'],
  ['W006240', 'willpower', 'n.', '意志力', 'LI-LV4U06-V108', 64, 'determination'],
  ['W006241', 'sonata', 'n.', '奏鳴曲', 'LI-LV4U06-V112', 65, 'composition'],
  ['W006242', 'co-worker', 'n.', '同事', 'LI-LV4U06-V113', 66, 'colleague'],
  ['W006243', 'ill-tempered', 'adj.', '壞脾氣的', 'LI-LV4U06-V114', 66, 'colleague'],
  ['W006244', 'proposition', 'n.', '（尤指商業上的）提議／案', 'LI-LV4U06-V116', 66, 'proposal'],
] as const;

const entriesU07 = [
  ['W006248', 'discontent', 'adj.', '不滿意的', 'LI-LV4U07-V055', 68, 'content'],
  ['W006250', 'disassemble', 'vt.', '分解', 'LI-LV4U07-V063', 69, 'assemble'],
  ['W006251', 'automated', 'adj.', '自動化的', 'LI-LV4U07-V064', 70, 'assembly'],
  ['W006252', 'phenomenal', 'adj.', '了不起的；令人印象深刻的', 'LI-LV4U07-V066', 71, 'phenomenon'],
  ['W006253', 'situate', 'vt.', '使位於', 'LI-LV4U07-V073', 71, 'site'],
  ['W006254', 'academically', 'adv.', '學術上', 'LI-LV4U07-V074', 73, 'academic'],
  ['W006255', 'maximize', 'vt.', '使增加到最大極限', 'LI-LV4U07-V076', 73, 'maximum'],
  ['W006256', 'pulp', 'n.', '紙漿', 'LI-LV4U07-V080', 73, 'manufacture'],
  ['W006257', 'collaborate', 'vi.', '合作', 'LI-LV4U07-V084', 74, 'cooperate'],
  ['W006258', 'cooperatively', 'adv.', '配合地', 'LI-LV4U07-V087', 74, 'cooperative'],
  ['W001179', 'comic', 'adj./n.', '喜劇的；滑稽的；漫畫', 'LI-LV4U07-V098', 75, 'tragic'],
  ['W006259', 'shrew', 'n.', '潑婦', 'LI-LV4U07-V101', 75, 'comedy'],
  ['W006260', 'constituent', 'adj./n.', '組成的；成分；要素；選民', 'LI-LV4U07-V104', 75, 'constitute'],
  ['W006261', 'handbook', 'n.', '手冊；指南', 'LI-LV4U07-V113', 76, 'manual'],
  ['W006262', 'squabble', 'vi./n.', '爭吵；口角', 'LI-LV4U07-V114', 77, 'quarrel'],
  ['W006263', 'renewal', 'n.', '更新', 'LI-LV4U07-V117', 77, 'renew'],
] as const;

const entriesU08 = [
  ['W006267', 'prominence', 'n.', '傑出', 'LI-LV4U08-V047', 79, 'prominent'],
  ['W006268', 'eminent', 'adj.', '重要的；有影響力的', 'LI-LV4U08-V048', 79, 'prominent'],
  ['W006269', 'incidental', 'adj.', '附帶的', 'LI-LV4U08-V054', 80, 'incident'],
  ['W006270', 'incidentally', 'adv.', '對了；附帶地；順帶一提', 'LI-LV4U08-V055', 80, 'incident'],
  ['W006272', 'euthanasia', 'n.', '安樂死', 'LI-LV4U08-V068', 81, 'convention'],
  ['W006273', 'sympathetically', 'adv.', '同情地', 'LI-LV4U08-V075', 83, 'sympathetic'],
  ['W006274', 'attached', 'adj.', '喜歡的；依戀的', 'LI-LV4U08-V076', 84, 'attach'],
  ['W006275', 'maternal', 'adj.', '母親的', 'LI-LV4U08-V080', 84, 'attachment'],
  ['W006276', 'spiritually', 'adv.', '精神上', 'LI-LV4U08-V083', 84, 'spiritual'],
  ['W006277', 'indefinite', 'adj.', '不確定的', 'LI-LV4U08-V091', 85, 'definite'],
  ['W006279', 'certainly', 'adv.', '必定地', 'LI-LV4U08-V093', 85, 'definitely'],
  ['W002017', 'advisor', 'n.', '顧問', 'LI-LV4U08-V103', 87, 'consultant'],
  ['W002017', 'adviser', 'n.', '顧問（advisor 的另一拼法）', 'LI-LV4U08-V104', 87, 'consultant'],
  ['W006280', 'installment', 'n.', '分期付款；一回；一集', 'LI-LV4U08-V110', 88, 'install'],
  ['W006281', 'secluded', 'adj.', '與世隔絕的', 'LI-LV4U08-V112', 89, 'isolated'],
  ['W006282', 'lumberjack', 'n.', '伐木工人', 'LI-LV4U08-V113', 89, 'isolated'],
  ['W006283', 'well-being', 'n.', '福祉', 'LI-LV4U08-V116', 89, 'welfare'],
  ['W006284', 'appreciative', 'adj.', '有欣賞能力的；感激的', 'LI-LV4U08-V118', 89, 'appreciation'],
] as const;

const entriesU09 = [
  ['W006291', 'ceaseless', 'adj.', '不停的', 'LI-LV4U09-V050', 91, 'continuous'],
  ['W006292', 'endlessly', 'adv.', '不停地', 'LI-LV4U09-V051', 91, 'continuously'],
  ['W006293', 'ceaselessly', 'adv.', '不停地', 'LI-LV4U09-V052', 91, 'continuously'],
  ['W006294', 'time-consuming', 'adj.', '耗時的', 'LI-LV4U09-V057', 92, 'consume'],
  ['W006295', 'miscalculate', 'vt.', '算錯', 'LI-LV4U09-V062', 93, 'calculate'],
  ['W006296', 'miscalculation', 'n.', '算錯', 'LI-LV4U09-V063', 93, 'calculation'],
  ['W006297', 'mechanics', 'n.', '機械學（不可數）', 'LI-LV4U09-V073', 94, 'mechanical'],
  ['W006298', 'eyewitness', 'n.', '目擊者', 'LI-LV4U09-V075', 95, 'witness'],
  ['W006299', 'bossy', 'adj.', '跋扈的；頤指氣使的', 'LI-LV4U09-V078', 95, 'dominant'],
  ['W006300', 'domineering', 'adj.', '跋扈的', 'LI-LV4U09-V079', 95, 'dominant'],
  ['W006301', 'domination', 'n.', '統治；支配', 'LI-LV4U09-V080', 95, 'dominate'],
  ['W006304', 'virtuous', 'adj.', '有品德的；清高的', 'LI-LV4U09-V090', 97, 'virtue'],
  ['W006305', 'perpetual', 'adj.', '永遠的', 'LI-LV4U09-V092', 97, 'permanent'],
  ['W006306', 'fortress', 'n.', '要塞', 'LI-LV4U09-V097', 98, 'fort'],
  ['W006307', 'receptionist', 'n.', '（公司、醫院、辦公室的）接待員／櫃檯人員', 'LI-LV4U09-V101', 98, 'reception'],
  ['W006308', 'authenticity', 'n.', '真實性', 'LI-LV4U09-V103', 98, 'authentic'],
  ['W006309', 'indicator', 'n.', '指標；指示器；方向燈', 'LI-LV4U09-V107', 99, 'indication'],
  ['W006310', 'primeval', 'adj.', '原始的', 'LI-LV4U09-V109', 99, 'primitive'],
  ['W006311', 'tribesman', 'n.', '部落居民', 'LI-LV4U09-V110', 99, 'primitive'],
  ['W006312', 'categorize', 'vt.', '將……分類', 'LI-LV4U09-V119', 100, 'category'],
] as const;

const entriesU10 = [
  ['W006320', 'demerit', 'n.', '缺點', 'LI-LV4U10-V046', 101, 'merit'],
  ['W006321', 'seniority', 'n.', '年資；資歷', 'LI-LV4U10-V047', 101, 'merit'],
  ['W006322', 'dignitary', 'n.', '權貴顯要', 'LI-LV4U10-V048', 101, 'dignity'],
  ['W006323', 'self-esteem', 'n.', '自尊', 'LI-LV4U10-V049', 101, 'dignity'],
  ['W006324', 'differently', 'adv.', '不同地', 'LI-LV4U10-V051', 102, 'differ'],
  ['W006325', 'differential', 'adj.', '差異的', 'LI-LV4U10-V053', 102, 'differ'],
  ['W006326', 'troubling', 'adj.', '令人煩惱的', 'LI-LV4U10-V066', 103, 'disturbing'],
  ['W006327', 'worrying', 'adj.', '令人擔憂的', 'LI-LV4U10-V067', 103, 'disturbing'],
  ['W006329', 'predictable', 'adj.', '可預測的', 'LI-LV4U10-V069', 104, 'predict'],
  ['W006330', 'foretell', 'vt.', '預言', 'LI-LV4U10-V070', 104, 'predict'],
  ['W006293', 'ceaselessly', 'adv.', '不停地', 'LI-LV4U10-V072', 104, 'cease'],
  ['W006333', 'implementation', 'n.', '實施；執行', 'LI-LV4U10-V082', 106, 'enforcement'],
  ['W006334', 'epoch', 'n.', '時代', 'LI-LV4U10-V086', 106, 'era'],
  ['W006335', 'dependant', 'n.', '扶養親屬；眷屬（英式拼法）', 'LI-LV4U10-V087', 107, 'dependent'],
  ['W006336', 'frequently', 'adv.', '經常地', 'LI-LV4U10-V093', 107, 'frequency'],
  ['W006337', 'reasoning', 'n.', '推理', 'LI-LV4U10-V094', 108, 'logic'],
  ['W001482', 'judgment', 'n.', '判斷', 'LI-LV4U10-V095', 108, 'logic'],
  ['W006338', 'illogically', 'adv.', '不合邏輯地', 'LI-LV4U10-V099', 108, 'illogical'],
  ['W006339', 'irrational', 'adj.', '無理的', 'LI-LV4U10-V100', 108, 'illogical'],
  ['W006340', 'unreasonable', 'adj.', '不講理的', 'LI-LV4U10-V101', 108, 'illogical'],
  ['W006341', 'admittance', 'n.', '（常指實際或實體的）進入（非抽象的進入）', 'LI-LV4U10-V105', 109, 'admission'],
] as const;

const entriesU11 = [
  ['W006347', 'psychiatrist', 'n.', '精神科醫師', 'LI-LV4U11-V053', 113, 'psychologist'],
  ['W001289', 'earring', 'n.', '耳環', 'LI-LV4U11-V056', 114, 'bracelet'],
  ['W006348', 'pendant', 'n.', '（項鍊上的）墜飾', 'LI-LV4U11-V057', 114, 'bracelet'],
  ['W006349', 'enthusiastically', 'adv.', '熱衷地', 'LI-LV4U11-V061', 114, 'enthusiasm'],
  ['W006123', 'inspiring', 'adj.', '激勵人心的', 'LI-LV4U11-V064', 115, 'inspire'],
  ['W006350', 'inspired', 'adj.', '受到啟發的；卓越的', 'LI-LV4U11-V065', 115, 'inspire'],
  ['W006351', 'pocket money', 'n.', '零用錢（英）', 'LI-LV4U11-V066', 115, 'allowance'],
  ['W006352', 'harmoniously', 'adv.', '和諧地', 'LI-LV4U11-V067', 116, 'harmonious'],
  ['W006353', 'melodious', 'adj.', '悅耳的', 'LI-LV4U11-V068', 116, 'harmonious'],
  ['W006354', 'luckily', 'adv.', '幸運地', 'LI-LV4U11-V071', 116, 'fortunately'],
  ['W006355', 'unlucky', 'adj.', '不幸的', 'LI-LV4U11-V072', 116, 'unfortunate'],
  ['W006356', 'audible', 'adj.', '可聽見的', 'LI-LV4U11-V085', 118, 'audio'],
  ['W006357', 'cassette', 'n.', '卡式錄音帶', 'LI-LV4U11-V086', 118, 'audio'],
  ['W006358', 'rhythmic', 'adj.', '有節奏的', 'LI-LV4U11-V087', 118, 'rhythm'],
  ['W006359', 'voluntarily', 'adv.', '自願地；自動地', 'LI-LV4U11-V089', 119, 'voluntary'],
  ['W006360', 'fictional', 'adj.', '虛構的', 'LI-LV4U11-V090', 120, 'fiction'],
  ['W006361', 'nonfiction', 'n.', '非小說類（集合名詞，不可數）', 'LI-LV4U11-V091', 120, 'fiction'],
  ['W006362', 'entertaining', 'adj.', '有娛樂性；令人愉快的', 'LI-LV4U11-V093', 120, 'entertain'],
  ['W006363', 'delicately', 'adv.', '精緻地', 'LI-LV4U11-V095', 121, 'delicate'],
  ['W006364', 'frail', 'adj.', '虛弱的', 'LI-LV4U11-V097', 121, 'fragile'],
  ['W006365', 'macaroni', 'n.', '（義大利）通心粉／麵', 'LI-LV4U11-V103', 122, 'pasta'],
] as const;

const entriesU12 = [
  ['W006367', 'apprehension', 'n.', '憂慮', 'LI-LV4U12-V049', 123, 'anxiety'],
  ['W006369', 'disciplined', 'adj.', '（人）有紀律的', 'LI-LV4U12-V057', 123, 'discipline'],
  ['W006370', 'spoiled', 'adj.', '被寵壞的', 'LI-LV4U12-V059', 123, 'discipline'],
  ['W006371', 'incompetence', 'n.', '不適任；無能力', 'LI-LV4U12-V061', 124, 'dismiss'],
  ['W006372', 'retrieval', 'n.', '找回', 'LI-LV4U12-V068', 126, 'recovery'],
  ['W006373', 'recuperation', 'n.', '復元', 'LI-LV4U12-V069', 126, 'recovery'],
  ['W006374', 'repute', 'n.', '名譽（不可數）', 'LI-LV4U12-V084', 127, 'reputation'],
  ['W006375', 'completely', 'adv.', '徹底地', 'LI-LV4U12-V088', 127, 'absolutely'],
  ['W006376', 'withdrawal', 'n.', '提款；撤退；收回', 'LI-LV4U12-V091', 127, 'withdraw'],
  ['W006377', 'monumental', 'adj.', '巨大的', 'LI-LV4U12-V093', 128, 'monument'],
  ['W006378', 'conveyor belt', 'n.', '輸送帶', 'LI-LV4U12-V096', 129, 'convey'],
  ['W006379', 'tortilla', 'n.', '玉米薄餅', 'LI-LV4U12-V101', 129, 'grind'],
  ['W006380', 'gratefulness', 'n.', '感激', 'LI-LV4U12-V107', 130, 'gratitude'],
  ['W006381', 'thankfulness', 'n.', '感謝', 'LI-LV4U12-V108', 130, 'gratitude'],
  ['W006382', 'amicable', 'adj.', '親切的', 'LI-LV4U12-V115', 131, 'gracious'],
  ['W006383', 'immature', 'adj.', '不成熟的', 'LI-LV4U12-V119', 132, 'maturity'],
  ['W006384', 'neglectful', 'adj.', '疏忽的', 'LI-LV4U12-V120', 132, 'neglect'],
  ['W006385', 'negligent', 'adj.', '疏忽的', 'LI-LV4U12-V121', 132, 'neglect'],
  ['W006386', 'exactness', 'n.', '準確', 'LI-LV4U12-V125', 133, 'accuracy'],
  ['W003918', 'statistics', 'n.', '統計數字（恆用複數）；統計學（不可數）', 'LI-LV4U12-V126', 133, 'accuracy'],
  ['W006387', 'enduring', 'adj.', '持久的；永久的', 'LI-LV4U12-V128', 134, 'endure'],
  ['W006388', 'endurable', 'adj.', '可忍受的', 'LI-LV4U12-V129', 134, 'endure'],
  ['W006389', 'yarn', 'n.', '紗；紗線', 'LI-LV4U12-V140', 135, 'yawn'],
  ['W006390', 'aristocratic', 'adj.', '貴族的', 'LI-LV4U12-V143', 135, 'noble'],
] as const;

const entriesU13 = [
  ['W006395', 'honored', 'adj.', '榮幸的', 'LI-LV4U13-V050', 137, 'privileged'],
  ['W006396', 'humane', 'adj.', '人道的', 'LI-LV4U13-V056', 139, 'humanity'],
  ['W006397', 'humanist', 'n.', '人道／文主義者', 'LI-LV4U13-V057', 139, 'humanity'],
  ['W006398', 'humanitarian', 'adj./n.', '人道的；人道主義者', 'LI-LV4U13-V058', 139, 'humanity'],
  ['W006399', 'human being', 'n.', '人類', 'LI-LV4U13-V059', 139, 'humanity'],
  ['W002521', 'mankind', 'n.', '人類', 'LI-LV4U13-V060', 139, 'humanity'],
  ['W006400', 'inhuman', 'adj.', '沒人性的', 'LI-LV4U13-V061', 139, 'humanity'],
  ['W006401', 'martyr', 'n.', '烈士；殉道者', 'LI-LV4U13-V062', 139, 'sacrifice'],
  ['W006402', 'depressed', 'adj.', '感到沮喪的', 'LI-LV4U13-V064', 139, 'depression'],
  ['W006403', 'depressing', 'adj.', '令人沮喪的', 'LI-LV4U13-V065', 139, 'depression'],
  ['W006404', 'sadness', 'n.', '悲傷', 'LI-LV4U13-V066', 139, 'depression'],
  ['W006405', 'faithfulness', 'n.', '忠誠', 'LI-LV4U13-V071', 140, 'loyalty'],
  ['W006406', 'forerunner', 'n.', '先驅', 'LI-LV4U13-V082', 142, 'pioneer'],
  ['W006407', 'accessibility', 'n.', '易接近', 'LI-LV4U13-V085', 142, 'access'],
  ['W006408', 'appraise', 'vt.', '評估', 'LI-LV4U13-V088', 142, 'evaluate'],
  ['W006409', 'appraisal', 'n.', '評估', 'LI-LV4U13-V090', 143, 'evaluation'],
  ['W006410', 'noxious', 'adj.', '有害的；有毒的', 'LI-LV4U13-V100', 144, 'exhaust'],
  ['W006411', 'tiring', 'adj.', '累人的', 'LI-LV4U13-V101', 144, 'exhausting'],
  ['W006412', 'grueling', 'adj.', '使人耗費精力的', 'LI-LV4U13-V102', 144, 'exhausting'],
  ['W006413', 'tiredness', 'n.', '疲勞', 'LI-LV4U13-V103', 144, 'exhaustion'],
  ['W006414', 'rebellious', 'adj.', '造反的；有叛逆性格的', 'LI-LV4U13-V107', 144, 'rebel'],
  ['W006415', 'mystical', 'adj.', '神祕的', 'LI-LV4U13-V119', 145, 'mysterious'],
  ['W006416', 'mystic', 'adj.', '神祕的', 'LI-LV4U13-V120', 145, 'mysterious'],
  ['W006417', 'mythical', 'adj.', '神話的；虛構的', 'LI-LV4U13-V121', 145, 'mysterious'],
  ['W006418', 'heavenly', 'adj.', '天堂的', 'LI-LV4U13-V122', 146, 'divine'],
  ['W006419', 'err', 'vi.', '犯錯', 'LI-LV4U13-V123', 146, 'divine'],
  ['W006420', 'extravagance', 'n.', '奢侈；浪費', 'LI-LV4U13-V124', 146, 'luxury'],
  ['W006421', 'extravagant', 'adj.', '奢侈的；浪費的', 'LI-LV4U13-V125', 146, 'luxurious'],
  ['W005417', 'headphones', 'n.', '（掛在頭上的）耳機（恆用複數）', 'LI-LV4U13-V129', 147, 'earphone'],
  ['W006422', 'chitchat', 'vi./n.', '閒聊', 'LI-LV4U13-V130', 147, 'chew'],
  ['W006423', 'chewing gum', 'n.', '口香糖', 'LI-LV4U13-V131', 147, 'chew'],
  ['W006424', 'lifesaver', 'n.', '救生員', 'LI-LV4U13-V132', 148, 'lifeguard'],
] as const;

const entriesU14 = [
  ['W006430', 'incomplete', 'adj.', '不完整的', 'LI-LV4U14-V048', 149, 'partial'],
  ['W006431', 'limited', 'adj.', '有限的', 'LI-LV4U14-V049', 149, 'partial'],
  ['W006432', 'unbiased', 'adj.', '不偏袒的', 'LI-LV4U14-V052', 149, 'impartial'],
  ['W006433', 'sunstroke', 'n.', '中暑（＝sun stroke）', 'LI-LV4U14-V056', 150, 'stroke'],
  ['W006434', 'backstroke', 'n.', '仰式；仰泳', 'LI-LV4U14-V058', 150, 'stroke'],
  ['W006435', 'overstate', 'vt.', '過於誇大', 'LI-LV4U14-V060', 150, 'exaggerate'],
  ['W006437', 'clarification', 'n.', '澄清；說明', 'LI-LV4U14-V063', 150, 'clarify'],
  ['W006438', 'consulate', 'n.', '領事館', 'LI-LV4U14-V068', 151, 'embassy'],
  ['W006439', 'reformer', 'n.', '改革派人士', 'LI-LV4U14-V074', 151, 'conservative'],
  ['W006440', 'merciful', 'adj.', '仁慈的', 'LI-LV4U14-V075', 152, 'mercy'],
  ['W006441', 'kindness', 'n.', '仁慈', 'LI-LV4U14-V076', 152, 'mercy'],
  ['W006442', 'merciless', 'adj.', '無慈悲心的', 'LI-LV4U14-V079', 152, 'mercy'],
  ['W006443', 'cold-blooded', 'adj.', '冷血的', 'LI-LV4U14-V080', 152, 'mercy'],
  ['W006444', 'heartless', 'adj.', '無情的', 'LI-LV4U14-V081', 152, 'mercy'],
  ['W006445', 'respectably', 'adv.', '可敬地；體面地', 'LI-LV4U14-V085', 152, 'respectable'],
  ['W006446', 'respectfully', 'adv.', '恭敬地；尊敬地', 'LI-LV4U14-V087', 153, 'respectful'],
  ['W006447', 'negotiable', 'adj.', '可商量的', 'LI-LV4U14-V101', 156, 'negotiate'],
  ['W006448', 'hindrance', 'n.', '障礙', 'LI-LV4U14-V105', 157, 'barrier'],
  ['W006449', 'fantasize', 'vt./vi.', '幻想', 'LI-LV4U14-V107', 157, 'fantastic'],
  ['W006450', 'futuristic', 'adj.', '幻想未來的', 'LI-LV4U14-V110', 158, 'fantastic'],
  ['W006451', 'candlelit', 'adj.', '燭光的', 'LI-LV4U14-V112', 158, 'fantasy'],
  ['W006452', 'best man', 'n.', '伴郎', 'LI-LV4U14-V117', 159, 'bridegroom'],
  ['W006453', 'maid of honor', 'n.', '（首席）伴娘', 'LI-LV4U14-V118', 159, 'bridegroom'],
  ['W006454', 'bridesmaid', 'n.', '伴娘', 'LI-LV4U14-V119', 159, 'bridegroom'],
  ['W006455', 'courageously', 'adv.', '勇敢地', 'LI-LV4U14-V126', 159, 'courageous'],
] as const;

const entriesU15 = [
  ['W006462', 'unlimited', 'adj.', '無限制的', 'LI-LV4U15-V050', 162, 'endless'],
  ['W006463', 'boundless', 'adj.', '無窮的', 'LI-LV4U15-V051', 162, 'endless'],
  ['W006464', 'limitless', 'adj.', '無限制的', 'LI-LV4U15-V053', 162, 'endless'],
  ['W006465', 'restlessly', 'adv.', '不安地；不停地', 'LI-LV4U15-V058', 162, 'restless'],
  ['W006466', 'edgy', 'adj.', '坐立不安的；急躁的', 'LI-LV4U15-V059', 162, 'restless'],
  ['W006467', 'hopelessly', 'adv.', '絕望地', 'LI-LV4U15-V060', 162, 'hopeless'],
  ['W006468', 'unpromising', 'adj.', '沒希望的', 'LI-LV4U15-V062', 163, 'hopeless'],
  ['W006469', 'kimono', 'n.', '（日本女性穿的）和服', 'LI-LV4U15-V069', 164, 'costume'],
  ['W006470', 'correction', 'n.', '改正', 'LI-LV4U15-V073', 164, 'revision'],
  ['W006471', 'modification', 'n.', '修改', 'LI-LV4U15-V074', 164, 'revision'],
  ['W006472', 'amendment', 'n.', '修正', 'LI-LV4U15-V075', 164, 'revision'],
  ['W006473', 'gravestone', 'n.', '墓碑', 'LI-LV4U15-V076', 165, 'grave'],
  ['W006474', 'graveyard', 'n.', '墓地', 'LI-LV4U15-V077', 165, 'grave'],
  ['W006475', 'triumphant', 'adj.', '勝利的', 'LI-LV4U15-V080', 166, 'triumph'],
  ['W006476', 'triumphantly', 'adv.', '成功地', 'LI-LV4U15-V081', 166, 'triumph'],
  ['W006477', 'mutually', 'adv.', '互相地', 'LI-LV4U15-V083', 167, 'mutual'],
  ['W006478', 'reciprocal', 'adj.', '互相的', 'LI-LV4U15-V084', 167, 'mutual'],
  ['W006479', 'blockbuster', 'n.', '極為成功的影片／書', 'LI-LV4U15-V088', 167, 'adapt'],
  ['W006480', 'adoption', 'n.', '採用；採納；收養', 'LI-LV4U15-V089', 167, 'adopt'],
  ['W006481', 'adopted', 'adj.', '被領養的', 'LI-LV4U15-V090', 167, 'adopt'],
  ['W006482', 'adoptive', 'adj.', '（主動）領養的', 'LI-LV4U15-V092', 168, 'adopt'],
  ['W006483', 'divorcee', 'n.', '離婚者', 'LI-LV4U15-V099', 168, 'divorce'],
  ['W006484', 'rewarding', 'adj.', '有報酬的；值得的', 'LI-LV4U15-V100', 169, 'reward'],
  ['W006485', 'belligerent', 'adj.', '好鬥的', 'LI-LV4U15-V104', 170, 'aggressive'],
  ['W006486', 'inconvenience', 'n.', '不便', 'LI-LV4U15-V111', 171, 'convenience'],
  ['W006487', 'boyhood', 'n.', '（男性的）童年', 'LI-LV4U15-V114', 171, 'concerning'],
] as const;

const entriesU16 = [
  ['W006489', 'a chest of drawers', 'phr.', '五斗櫃；（有抽屜的）衣櫃', 'LI-LV4U16-V049', 173, 'cabinet'],
  ['W006490', 'classified', 'adj.', '分類的', 'LI-LV4U16-V051', 173, 'classify'],
  ['W006491', 'categorization', 'n.', '分類', 'LI-LV4U16-V053', 173, 'classification'],
  ['W006492', 'caste', 'n.', '（印度）種姓制度', 'LI-LV4U16-V054', 173, 'classification'],
  ['W006493', 'infatuated', 'adj.', '迷戀的', 'LI-LV4U16-V055', 174, 'crush'],
  ['W006494', 'cymbal', 'n.', '銅鈸', 'LI-LV4U16-V058', 174, 'clash'],
  ['W006495', 'fall down', 'phr.', '倒塌', 'LI-LV4U16-V061', 174, 'collapse'],
  ['W006496', 'artifact', 'n.', '手工藝品', 'LI-LV4U16-V063', 175, 'artificial'],
  ['W006497', 'man-made', 'adj.', '人造的', 'LI-LV4U16-V064', 175, 'artificial'],
  ['W006498', 'perspiration', 'n.', '流汗；努力', 'LI-LV4U16-V067', 175, 'genius'],
  ['W006499', 'semiconductor', 'n.', '半導體', 'LI-LV4U16-V070', 176, 'conductor'],
  ['W006500', 'fatally', 'adv.', '致命地', 'LI-LV4U16-V075', 177, 'fatal'],
  ['W006501', 'fatality', 'n.', '（意外事故的）死亡者（可數）', 'LI-LV4U16-V076', 177, 'fatal'],
  ['W006502', 'penalize', 'vt.', '懲罰', 'LI-LV4U16-V080', 177, 'penalty'],
  ['W006503', 'intimately', 'adv.', '親暱地；詳細地', 'LI-LV4U16-V088', 178, 'intimate'],
  ['W006504', 'inflexible', 'adj.', '無彈性的；不可彎曲的', 'LI-LV4U16-V091', 178, 'flexible'],
  ['W006505', 'a rubber band', 'phr.', '橡皮筋', 'LI-LV4U16-V092', 178, 'elastic'],
  ['W006506', 'charming', 'adj.', '迷人的', 'LI-LV4U16-V099', 179, 'magnetic'],
  ['W006507', 'charismatic', 'adj.', '有魅力的', 'LI-LV4U16-V100', 179, 'magnetic'],
  ['W006508', 'unimaginable', 'adj.', '難以想像的', 'LI-LV4U16-V114', 182, 'imaginable'],
  ['W006509', 'cowardice', 'n.', '膽小；懦弱（不可數）', 'LI-LV4U16-V118', 182, 'coward'],
  ['W006510', 'suspiciously', 'adv.', '可疑地；鬼鬼祟祟地；懷疑地', 'LI-LV4U16-V120', 182, 'suspicious'],
] as const;

const entriesU21 = [
  ['W006523', 'wreckage', 'n.', '殘骸', 'LI-LV4U21-V047', 225, 'wreck'],
  ['W006524', 'shipwreck', 'n.', '船難；海難', 'LI-LV4U21-V050', 225, 'wreck'],
  ['W006526', 'sorceress', 'n.', '女術士；女魔法師', 'LI-LV4U21-V055', 225, 'witch'],
  ['W006527', 'sorcerer', 'n.', '男術士；男魔法師', 'LI-LV4U21-V057', 225, 'wizard'],
  ['W006528', 'cloak', 'n.', '披風；斗篷', 'LI-LV4U21-V058', 225, 'wizard'],
  ['W006529', 'praiseworthy', 'a.', '值得稱讚的', 'LI-LV4U21-V062', 226, 'admirable'],
  ['W006530', 'toupee', 'n.', '（男士用的）假髮', 'LI-LV4U21-V068', 227, 'bald'],
  ['W006531', 'broken', 'a.', '破損的', 'LI-LV4U21-V070', 228, 'broke'],
  ['W006532', 'biologist', 'n.', '生物學家', 'LI-LV4U21-V074', 228, 'biology'],
  ['W006533', 'precipice', 'n.', '斷崖', 'LI-LV4U21-V076', 230, 'cliff'],
  ['W006534', 'politeness', 'n.', '禮貌', 'LI-LV4U21-V082', 231, 'courtesy'],
  ['W006535', 'thorny', 'a.', '棘手的', 'LI-LV4U21-V083', 231, 'troublesome'],
  ['W006537', 'dodgeball', 'n.', '躲避球', 'LI-LV4U21-V088', 232, 'dodge'],
  ['W006538', 'wording', 'n.', '措詞', 'LI-LV4U21-V090', 232, 'ambiguous'],
  ['W006541', 'burglary', 'n.', '盜竊', 'LI-LV4U21-V094', 233, 'burglar'],
  ['W006542', 'burglarize', 'vt.', '破門盜竊', 'LI-LV4U21-V095', 233, 'burglar'],
  ['W006543', 'vulgar', 'a.', '粗俗的；下流的', 'LI-LV4U21-V099', 233, 'coarse'],
  ['W006544', 'waters', 'n.', '（某個國家的）水域（恆用複數）', 'LI-LV4U21-V102', 233, 'radar'],
  ['W006545', 'intuitive', 'a.', '直覺的', 'LI-LV4U21-V103', 233, 'intuition'],
] as const;

const entriesU22 = [
  ['W006548', 'digestive', 'a.', '消化的', 'LI-LV4U22-V051', 235, 'digest'],
  ['W006549', 'digitalize', 'vt.', '數位化', 'LI-LV4U22-V053', 236, 'digital'],
  ['W006550', 'digit', 'n.', '（從 0 到 9 的任何一個）數字', 'LI-LV4U22-V054', 236, 'digital'],
  ['W006551', 'industrious', 'a.', '勤勞的', 'LI-LV4U22-V055', 236, 'diligent'],
  ['W006552', 'assiduous', 'a.', '勤奮的', 'LI-LV4U22-V056', 236, 'diligent'],
  ['W006553', 'hardworking', 'a.', '努力的', 'LI-LV4U22-V057', 236, 'diligent'],
  ['W006556', 'sicken', 'vt.', '使噁心；使厭惡', 'LI-LV4U22-V067', 236, 'disgust'],
  ['W006557', 'sickening', 'a.', '令人作嘔的', 'LI-LV4U22-V068', 237, 'disgusting'],
  ['W006558', 'endangered', 'a.', '瀕臨絕種的', 'LI-LV4U22-V073', 237, 'endanger'],
  ['W006559', 'mashed', 'a.', '搗成糊／泥狀的', 'LI-LV4U22-V075', 238, 'feast'],
  ['W006560', 'flattery', 'n.', '諂媚', 'LI-LV4U22-V077', 238, 'flatter'],
  ['W006561', 'fluently', 'adv.', '流利地', 'LI-LV4U22-V079', 238, 'fluent'],
  ['W006562', 'miserly', 'a.', '吝嗇的', 'LI-LV4U22-V080', 239, 'stingy'],
  ['W006563', 'grammarian', 'n.', '文法家；研究文法的人', 'LI-LV4U22-V087', 240, 'grammar'],
  ['W006564', 'chopper', 'n.', '直昇機（非正式說法）', 'LI-LV4U22-V091', 241, 'helicopter'],
  ['W006565', 'copter', 'n.', '直昇機', 'LI-LV4U22-V092', 241, 'helicopter'],
  ['W006566', 'whirlybird', 'n.', '直昇機', 'LI-LV4U22-V093', 241, 'helicopter'],
  ['W006567', 'crook', 'n.', '（牧羊人等用的）曲柄杖', 'LI-LV4U22-V095', 241, 'hook'],
  ['W006568', 'idiomatic', 'a.', '慣用語的', 'LI-LV4U22-V102', 242, 'idiom'],
  ['W006569', 'deflation', 'n.', '通貨緊縮；物價下跌', 'LI-LV4U22-V104', 242, 'inflation'],
  ['W006570', 'resin', 'n.', '樹脂（不可數）', 'LI-LV4U22-V110', 244, 'raisin'],
  ['W006572', 'fishbowl', 'n.', '（小型如碗狀的）魚缸', 'LI-LV4U22-V113', 244, 'aquarium'],
  ['W006574', 'motherland', 'n.', '祖國', 'LI-LV4U22-V115', 244, 'homeland'],
  ['W006575', 'fatherland', 'n.', '祖國', 'LI-LV4U22-V116', 244, 'homeland'],
] as const;

const entriesU23 = [
  ['W006579', 'binoculars', 'n.', '雙筒望遠鏡（恆用複數）', 'LI-LV4U23-V051', 247, 'microscope'],
  ['W006581', 'recyclable', 'adj.', '可回收利用的', 'LI-LV4U23-V056', 248, 'recycle'],
  ['W006582', 'demonstrator', 'n.', '示威者', 'LI-LV4U23-V061', 249, 'slogan'],
  ['W006583', 'malpractice', 'n.', '誤診；不法行為', 'LI-LV4U23-V065', 249, 'surgeon'],
  ['W006584', 'Siamese twins', 'n.', '連體嬰', 'LI-LV4U23-V068', 249, 'surgery'],
  ['W006585', 'cruiser', 'n.', '遊艇', 'LI-LV4U23-V076', 250, 'voyage'],
  ['W006586', 'crafty', 'adj.', '奸詐的', 'LI-LV4U23-V081', 251, 'cunning'],
  ['W006587', 'foxy', 'adj.', '狡猾的', 'LI-LV4U23-V082', 251, 'cunning'],
  ['W006588', 'gauze', 'n.', '紗布', 'LI-LV4U23-V097', 253, 'bandage'],
  ['W006589', 'sprain', 'vt.', '扭傷', 'LI-LV4U23-V098', 253, 'bandage'],
  ['W006590', 'streak', 'n.', '條紋；痕', 'LI-LV4U23-V104', 254, 'stripe'],
  ['W006591', 'prawn', 'n.', '大蝦', 'LI-LV4U23-V107', 254, 'lobster'],
  ['W006592', 'mineworker', 'n.', '礦工', 'LI-LV4U23-V110', 255, 'miner'],
  ['W006593', 'hawk-eyed', 'adj.', '目光銳利的', 'LI-LV4U23-V111', 255, 'hawk'],
  ['W006594', 'kayak', 'n.', '（愛斯基摩人用的）獨木舟', 'LI-LV4U23-V112', 256, 'canoe'],
  ['W006595', 'systematically', 'adv.', '有系統地', 'LI-LV4U23-V114', 256, 'systematic'],
  ['W006596', 'evaporate', 'vi./vt.', '（使）蒸發', 'LI-LV4U23-V116', 256, 'dew'],
  ['W006597', 'beehive', 'n.', '蜂巢', 'LI-LV4U23-V117', 256, 'hive'],
] as const;

const entriesU24 = [
  ['W006600', 'stinginess', 'n.', '小器；吝嗇', 'LI-LV4U24-V050', 257, 'generosity'],
  ['W006601', 'schooling', 'n.', '學校教育（＝school education）', 'LI-LV4U24-V055', 258, 'ignorant'],
  ['W006602', 'unlawful', 'adj.', '不合法的', 'LI-LV4U24-V060', 259, 'lawful'],
  ['W006603', 'illegal', 'adj.', '非法的', 'LI-LV4U24-V061', 259, 'lawful'],
  ['W006604', 'polyester', 'n.', '聚酯', 'LI-LV4U24-V062', 259, 'nylon'],
  ['W006605', 'destitute', 'adj.', '貧困的', 'LI-LV4U24-V071', 261, 'needy'],
  ['W006608', 'distasteful', 'adj.', '使人不愉快的', 'LI-LV4U24-V080', 262, 'offensive'],
  ['W006609', 'perfectly', 'adv.', '完美地', 'LI-LV4U24-V083', 263, 'perfection'],
  ['W006610', 'perfectionist', 'n.', '完美主義者', 'LI-LV4U24-V084', 263, 'perfection'],
  ['W006611', 'precipitation', 'n.', '（雨或雪的）降落', 'LI-LV4U24-V091', 264, 'rainfall'],
  ['W006612', 'killer', 'n.', '殺手', 'LI-LV4U24-V095', 265, 'murderer'],
  ['W006613', 'remorse', 'n.', '懊悔；自責', 'LI-LV4U24-V096', 265, 'murderer'],
  ['W006614', 'windmill', 'n.', '風車', 'LI-LV4U24-V099', 265, 'mill'],
  ['W006615', 'nuisance', 'n.', '令人討厭的人或事物', 'LI-LV4U24-V102', 266, 'pest'],
  ['W006617', 'nourishing', 'adj.', '營養的', 'LI-LV4U24-V104', 266, 'nutritious'],
] as const;

const cases = [
  {
    unit: 1, entries: entriesU01, proof: proofU01, restore: beforeCardsU01Text, current: beforeCardsU02Text,
    prior: 84, fullCount: 6188, starterCount: 5899,
    offsets: [48, 49, 49, 49, 49, 49, 51, 54, 61, 62, 67, 68, 78, 80, 80, 80],
  },
  {
    unit: 2, entries: entriesU02, proof: proofU02, restore: beforeCardsU02Text, current: beforeCardsU03Text,
    prior: 107, fullCount: 6206, starterCount: 5917,
    offsets: [48, 49, 49, 69, 70, 70, 72, 72, 74, 74, 74, 79, 88, 88, 102, 105, 106, 106],
  },
  {
    unit: 3, entries: entriesU03, proof: proofU03, restore: beforeCardsU03Text, current: beforeCardsU04Text,
    prior: 92, fullCount: 6219, starterCount: 5930,
    offsets: [58, 58, 69, 71, 72, 73, 77, 86, 86, 89, 89, 89, 89],
  },
  {
    unit: 4, entries: entriesU04, proof: proofU04, restore: beforeCardsU04Text, current: beforeCardsU05Text,
    prior: 108, fullCount: 6234, starterCount: 5945,
    offsets: [56, 56, 62, 62, 64, 65, 72, 75, 75, 76, 79, 81, 82, 107, 107],
  },
  {
    unit: 5, entries: entriesU05, proof: proofU05, restore: beforeCardsU05Text, current: beforePluralU05Text,
    prior: 107, fullCount: 6258, starterCount: 5969,
    offsets: [46, 47, 51, 57, 64, 64, 64, 65, 66, 70, 71, 73, 74, 74, 78, 84, 91, 96, 96, 106, 106, 107, 107, 107],
  },
  {
    unit: 6, entries: entriesU06, proof: proofU06, restore: beforeCardsU06Text, current: beforeCardsU07Text,
    prior: 94, fullCount: 6276, starterCount: 5987,
    offsets: [58, 58, 61, 72, 73, 74, 75, 75, 78, 78, 84, 84, 88, 89, 92, 92, 92, 93],
  },
  {
    unit: 7, entries: entriesU07, proof: proofU07, restore: beforeCardsU07Text, current: beforeCardsU08Text,
    prior: 99, fullCount: 6291, starterCount: 6002,
    offsets: [53, 60, 60, 61, 67, 67, 68, 71, 74, 76, 85, 86, 88, 96, 96, 98],
  },
  {
    unit: 8, entries: entriesU08, proof: proofU08, restore: beforeCardsU08Text, current: beforeCardsU09Text,
    prior: 103, fullCount: 6307, starterCount: 6018,
    offsets: [46, 46, 51, 51, 63, 69, 69, 72, 74, 81, 82, 91, 96, 97, 97, 99, 100],
  },
  {
    unit: 9, entries: entriesU09, proof: proofU09, restore: beforeCardsU09Text, current: beforeCardsU10Text,
    prior: 96, fullCount: 6327, starterCount: 6038,
    offsets: [49, 49, 49, 53, 57, 57, 66, 67, 69, 69, 69, 77, 77, 81, 84, 85, 87, 88, 88, 96],
  },
  {
    unit: 10, entries: entriesU10, proof: proofU10, restore: beforeCardsU10Text, current: beforeCardsU11Text,
    prior: 92, fullCount: 6346, starterCount: 6057,
    offsets: [45, 45, 45, 45, 46, 47, 59, 59, 60, 60, 61, 68, 71, 71, 76, 76, 76, 79, 79, 79, 82],
  },
  {
    unit: 11, entries: entriesU11, proof: proofU11, restore: beforeCardsU11Text, current: beforeCardsU12Text,
    prior: 80, fullCount: 6365, starterCount: 6076,
    offsets: [50, 52, 52, 55, 57, 57, 57, 57, 57, 59, 59, 71, 71, 71, 72, 72, 72, 73, 74, 75, 80],
  },
  {
    unit: 12, entries: entriesU12, proof: proofU12, restore: beforeCardsU12Text, current: beforePluralU12Text,
    prior: 115, fullCount: 6388, starterCount: 6099,
    offsets: [47, 54, 55, 56, 62, 62, 75, 78, 80, 81, 83, 87, 92, 92, 97, 100, 100, 100, 103, 103, 104, 104, 114, 115],
  },
  {
    unit: 13, entries: entriesU13, proof: proofU13, restore: beforeCardsU13Text, current: beforeBritishU13Text,
    prior: 101, fullCount: 6418, starterCount: 6129,
    offsets: [49, 54, 54, 54, 54, 54, 54, 54, 55, 55, 55, 58, 68, 70, 72, 73, 80, 80, 80, 80, 83, 92, 92, 92, 92, 92, 92, 92, 95, 95, 95, 95],
  },
  {
    unit: 14, entries: entriesU14, proof: proofU14, restore: beforeCardsU14Text, current: beforeAliasesU14Text,
    prior: 98, fullCount: 6443, starterCount: 6154,
    offsets: [47, 47, 49, 52, 52, 53, 55, 59, 64, 64, 64, 66, 66, 66, 69, 70, 83, 85, 85, 87, 88, 91, 91, 91, 97],
  },
  {
    unit: 15, entries: entriesU15, proof: proofU15, restore: beforeCardsU15Text, current: beforeCardsU16Text,
    prior: 88, fullCount: 6469, starterCount: 6180,
    offsets: [49, 49, 50, 54, 54, 54, 55, 61, 64, 64, 64, 64, 64, 66, 66, 67, 67, 70, 70, 70, 71, 77, 77, 80, 86, 88],
  },
  {
    unit: 16, entries: entriesU16, proof: proofU16, restore: beforeCardsU16Text, current: beforeReuseU16Text,
    prior: 97, fullCount: 6491, starterCount: 6202,
    offsets: [48, 49, 49, 49, 49, 51, 53, 54, 54, 56, 58, 62, 62, 65, 70, 72, 72, 78, 78, 89, 92, 93],
  },
  {
    unit: 21, entries: entriesU21, proof: proofU21, restore: beforeCardsU21Text, current: beforeReuseU21Text,
    prior: 79, fullCount: 6510, starterCount: 6221,
    offsets: [45, 47, 50, 51, 51, 54, 58, 59, 62, 63, 67, 67, 70, 71, 71, 71, 74, 76, 76],
  },
  {
    unit: 22, entries: entriesU22, proof: proofU22, restore: beforeCardsU22Text, current: beforeReuseU22Text,
    prior: 89, fullCount: 6534, starterCount: 6245,
    offsets: [50, 51, 51, 51, 51, 51, 58, 58, 62, 63, 64, 65, 65, 71, 74, 74, 74, 75, 81, 82, 87, 88, 88, 88],
  },
  {
    unit: 23, entries: entriesU23, proof: proofU23, restore: beforeCardsU23Text, current: beforeCardsU24Text,
    prior: 97, fullCount: 6552, starterCount: 6263,
    offsets: [50, 53, 57, 60, 62, 69, 73, 73, 87, 87, 91, 93, 95, 95, 95, 96, 97, 97],
  },
  {
    unit: 24, entries: entriesU24, proof: proofU24, restore: beforeCardsU24Text, current: beforeReuseU23Text,
    prior: 86, fullCount: 6567, starterCount: 6278,
    offsets: [49, 53, 57, 57, 57, 65, 71, 73, 73, 79, 82, 82, 84, 86, 86],
  },
] as const;

for (const { unit, entries, proof, restore, current, prior, fullCount, starterCount, offsets } of cases) {
  const cache = new Map<string, string>();
  const text = (path: string) => {
    if (!cache.has(path)) cache.set(path, current(path, read(path)));
    return cache.get(path)!;
  };
  const words: WordRecord[] = JSON.parse(text(full));
  const pack = JSON.parse(text(starter));
  const linkIds: string[] = entries.map(([id]) => id);
  const ids = [...new Set(linkIds)];

  it(`links the exact U${unit} related entries without changing the textbook readings`, () => {
    const source = text(`scripts/sources/LV4Unit${unit}.json`);
    expect(sha(source)).toBe(proof.sourceLfSha256);
    const { related } = JSON.parse(source);
    const path = `src/features/direct/curriculumLV4Unit${unit}.json`;
    const original = JSON.parse(restore(path, text(path)));
    for (const [id, word, pos, meaning, key, page, parentWord] of entries) {
      expect(related.filter((r: { word: string }) => r.word === word)).toMatchObject([{
        word, sourcePage: page, sourcePos: pos, chapterMeaningsZh: meaning, parentWord, officialWordId: null,
      }]);
      const rows = original.learningItems.filter((r: { learningItemId: string }) => r.learningItemId === key);
      expect(rows).toMatchObject([{
        displayWord: word, sourcePage: page, sensePos: pos, targetMeaningZh: meaning, chapterMeaningsZh: meaning,
        sourceRole: 'related', lexemeRef: word, officialWordId: null, officialSenseId: null,
        practiceMode: 'read_only', review: 'source_checked_text_only',
      }]);
      Object.assign(rows[0], { lexemeRef: id, officialWordId: id });
    }
    expect(JSON.parse(text(path))).toEqual(original);
    const items = unitItems(unit, 'LV4');
    const unlinked = items.filter(r => r.sourceRole === 'related' && !r.officialWordId);
    const pending: Partial<Record<number, string[]>> = {
      6: ['primarily', 'devoted'],
      12: ['unusual'],
      16: ['accomplished'],
      21: ['extreme sadness', 'wholesaler', 'sugar cane', 'sugarcane', 'cane sugar'],
      22: ['hard work', 'work hard', 'a high-rise building', 'a fish tank'],
      23: ['a magnifying glass'],
      24: ['a sweet dream', 'a day care center', 'a pain in the neck'],
    };
    expect(unlinked.map(r => r.displayWord)).toEqual(pending[unit] ?? []);
    if (unit === 9) {
      const priorRows = JSON.parse(text(path)).learningItems;
      expect(priorRows.find((r: { learningItemId: string }) => r.learningItemId === 'LI-LV4U09-V091')).toMatchObject({
        learningItemId: 'LI-LV4U09-V091', sourcePage: 97, targetMeaningZh: '無盡的',
        lexemeRef: 'endless', officialWordId: null, officialSenseId: null,
      });
    }
    expect(practiceIds(items)).toEqual([]);
    expect(proof.links).toEqual(entries.map(([wordId, word, , , learningItemId, sourcePage]) =>
      ({ wordId, word, learningItemId, sourcePage })));
  });

  it(`preserves U${unit} memberships and inserts the additions in textbook order`, () => {
    const latest = groupWordIds(templateGroup(unit, 'LV4'));
    const earlier = beforeSharedAdjectivePracticeIds(unit, beforeNotwithstandingPracticeIds(unit, latest));
    const group = unit === 23 ? beforeReuseU23PracticeIds(latest) :
      unit === 22 ? beforeReuseU22PracticeIds(latest) :
      unit === 21 ? beforeReuseU21PracticeIds(latest) :
      unit === 16 ? beforeReuseU16PracticeIds(latest) :
      unit === 12 ? beforePluralU12PracticeIds(unit, earlier) : beforePluralU05PracticeIds(unit, earlier);
    const { beforeWordIds, afterWordIds } = proof.practiceProjection;
    expect(beforeWordIds).toHaveLength(prior);
    const expected = [...beforeWordIds];
    offsets.forEach((offset, i) => expected.splice(offset + i, 0, ids[i]));
    expect(group).toEqual(expected);
    expect(group).toEqual(afterWordIds);
    expect(new Set(group).size).toBe(prior + ids.length);
    expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === unit)!.wordIds).toEqual(latest);
    expect(beforeRelatedCardsPracticeIds(unit, latest)).toEqual(beforeWordIds);
    expect(beforeSharedU21PracticeIds(unit, group)).toEqual(beforeSharedU21PracticeIds(unit, beforeWordIds));
    for (const id of ids) expect(() => beforeSharedU21PracticeIds(unit, group.filter(x => x !== id))).toThrow('unrecorded');
    expect(() => beforeSharedU21PracticeIds(unit, [...group, ids[0]])).toThrow('unrecorded');
  });

  it(`U${unit} keeps one card per source link in both dictionaries and resolves each import`, () => {
    const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
    const old = JSON.parse(restore(starter, text(starter)));
    expect(matchImportRows(input, old.words).map(m => m.status)).toEqual(linkIds.map(id => ['W001179', 'W002017', 'W001482', 'W001289', 'W003918', 'W002521', 'W005417'].includes(id) || (unit === 10 && id === 'W006293') || (unit === 11 && id === 'W006123') ? 'matched' : 'pending'));
    for (const list of [words, pack.words] as WordRecord[][]) {
      expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: unit === 8 ? 1 : 0 });
      for (const [wordId, word, pos, meaningZh, key] of entries) {
        if (wordId === 'W006293' && unit === 10) {
          expect([word, pos, key]).toEqual(['ceaselessly', 'adv.', 'LI-LV4U10-V072']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word, pos, meaningZh, level: 'LV4', status: 'draft',
            sourceNote: expect.stringContaining('LI-LV4U09-V052'),
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          continue;
        }
        if (wordId === 'W001482') {
          expect([unit, word, pos, meaningZh, key]).toEqual([10, 'judgment', 'n.', '判斷', 'LI-LV4U10-V095']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word: 'judgment/judgement', pos, level: 'LV2', wordVariants: ['judgment', 'judgement'],
            meaningZh: '裁判；宣告；判決書；判斷；審判', status: 'draft',
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          const withVariant = [...input, { word: 'judgement', meaning: '', row: input.length + 2 }];
          expect(selectedImportIds(matchImportRows(withVariant, list), {})).toEqual({ ids, duplicates: 1 });
          continue;
        }
        if (wordId === 'W006123' && unit === 11) {
          expect([word, pos, key]).toEqual(['inspiring', 'adj.', 'LI-LV4U11-V064']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word, pos, meaningZh, level: 'LV4', status: 'draft',
            sourceNote: expect.stringContaining('LV4 U01'),
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          continue;
        }
        if (wordId === 'W001289') {
          expect([unit, word, pos, meaningZh, key]).toEqual([11, 'earring', 'n.', '耳環', 'LI-LV4U11-V056']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word: 'earring(s)', pos, level: 'LV2', wordVariants: ['earring', 'earrings'],
            meaningZh: '耳環；耳飾（單數 earring；複數 earrings）',
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          const withPlural = [...input, { word: 'earrings', meaning: '', row: input.length + 2 }];
          expect(selectedImportIds(matchImportRows(withPlural, list), {})).toEqual({ ids, duplicates: 1 });
          continue;
        }
        if (wordId === 'W003918') {
          expect([unit, word, pos, key]).toEqual([12, 'statistics', 'n.', 'LI-LV4U12-V126']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word: 'statistic(s)', pos, level: 'LV4', wordVariants: ['statistic', 'statistics'],
            meaningZh: '統計量；統計的；統計學的；統計學；統計資料',
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          const withSingular = [...input, { word: 'statistic', meaning: '', row: input.length + 2 }];
          expect(selectedImportIds(matchImportRows(withSingular, list), {})).toEqual({ ids, duplicates: 1 });
          continue;
        }
        if (wordId === 'W002521' || wordId === 'W005417') {
          const human = wordId === 'W002521';
          expect([unit, word, pos, key]).toEqual(human
            ? [13, 'mankind', 'n.', 'LI-LV4U13-V060']
            : [13, 'headphones', 'n.', 'LI-LV4U13-V129']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([human
            ? { wordId, word: 'mankind/humankind', pos, level: 'LV3', wordVariants: ['mankind', 'humankind'] }
            : { wordId, word: 'headphone(s)', pos, level: 'LV6', wordVariants: ['headphone', 'headphones'] }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          const alternate = human ? 'humankind' : 'headphone';
          const inputWithAlias = [...input, { word: alternate, meaning: '', row: input.length + 2 }];
          expect(selectedImportIds(matchImportRows(inputWithAlias, list), {})).toEqual({ ids, duplicates: 1 });
          continue;
        }
        if (wordId === 'W002017') {
          expect(unit).toBe(8);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word: 'adviser/advisor', pos, level: 'LV3', wordVariants: ['adviser', 'advisor'],
            meaningZh: '顧問；勸告者；指導教師', status: 'draft',
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          continue;
        }
        if (wordId === 'W001179') {
          expect([unit, word, pos, key]).toEqual([7, 'comic', 'adj./n.', 'LI-LV4U07-V098']);
          const existing = list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
          expect(existing).toMatchObject([{
            wordId, word: 'comic(s)', pos, level: 'LV2', wordVariants: ['comic', 'comics'],
            meaningZh: '連環漫畫；喜劇演員；滑稽的人；滑稽的；連環畫',
          }]);
          expect(existing).toEqual(old.words.filter((w: WordRecord) => w.wordId === wordId));
          const withPlural = [...input, { word: 'comics', meaning: '', row: input.length + 2 }];
          expect(selectedImportIds(matchImportRows(withPlural, list), {})).toEqual({ ids, duplicates: 1 });
          continue;
        }
        expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word))).toMatchObject([{
          wordId, word, pos, meaningZh, wordVariants: [word], level: 'LV4', status: 'draft',
          sourceNote: expect.stringContaining(key),
        }]);
      }
    }
  });

  it(`U${unit} authenticates the five payloads and restores their exact predecessors`, () => {
    for (const [path, spec] of Object.entries(proof.files)) {
      const actual = text(path);
      expect(sha(actual), path).toBe(spec.afterHash);
      expect(sha(restore(path, actual)), path).toBe(spec.beforeHash);
      expect(() => restore(path, actual + ' ')).toThrow('drift');
    }
  });

  it(`U${unit} matches full and starter metadata to their current records`, () => {
    const meta = JSON.parse(text('public/data/v1/meta.json'));
    const digest = createHash('sha256');
    for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
      digest.update(text('public/data/v1/' + name + '.json'));
    }
    expect(words).toHaveLength(fullCount);
    expect(meta.counts.words).toBe(words.length);
    expect(meta.wordsHash).toBe(sha(text(full)));
    expect(meta.contentHash).toBe(digest.digest('hex'));
    const { meta: compact, ...datasets } = pack;
    expect(pack.words).toHaveLength(starterCount);
    expect(compact.counts.words).toBe(pack.words.length);
    expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
    expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
  });
}
