import type { WordRecord } from "../db/types";

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Match equivalent POS labels only when ranking choices. Keep the printed POS on the card.
function choicePos(pos: string): string {
  if (pos === "a.") return "adj.";
  return pos === "vt." || pos === "vi." ? "v." : pos;
}

function posOverlaps(a: WordRecord, b: WordRecord): boolean {
  return a.posAll.some(p => b.posAll.some(q => choicePos(p) === choicePos(q)));
}

function levelNum(level: string): number {
  return Number(level.replace("LV", "")) || 0;
}

// Compare display labels only. Keep the original records and relation lookup intact.
export function optionKey(value: string): string {
  return value.normalize("NFKC")
    .replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, c => /\s/u.test(c) ? c : "")
    .replace(/\s+/gu, " ").trim().toLowerCase().replace(/[‘’]/g, "'");
}

// Only these complete labels conflict in a choice set. Keep the displayed senses intact.
export const conflictingLabels: ReadonlyMap<string, string> = new Map([
  // U01 pp. 1–2 and 8–9 pair these meanings, including info and information.
  [optionKey("能生產的；有生產價值的；多產的；產出性的；富有成效的"), optionKey("多產的")],
  [optionKey("有說服力的；勸誘的；勸導性的"), optionKey("使人信服的")],
  [optionKey("節儉的；經濟的；合算的；節約的"), optionKey("節省的")],
  [optionKey("經濟；理財；節約；整體"), optionKey("節儉")],
  [optionKey("消息；知識；通知；情報"), optionKey("information 的縮寫：消息；資料")],
  // U02: the dictionary shows shared translations even where the book uses narrower senses.
  [optionKey("名聲；宣傳；公開場合；廣告"), optionKey("廣告")],
  [optionKey("文學；文藝；著作；廣告"), optionKey("廣告")],
  [optionKey("覺察到；遵守；注意到；慶祝"), optionKey("遵守；慶祝")],
  [optionKey("組成；存在於；一致"), optionKey("一致")],
  // U02 pp. 17–18, 21 also pair these forms in the textbook.
  [optionKey("保證；把握；信心；保險"), optionKey("自信")],
  [optionKey("代理商；政府代表；動原；媒介"), optionKey("經紀人；掮客")],
  [optionKey("偶然的；臨時的；特殊場合的"), optionKey("不常的")],
  // U03 pp. 24, 27–28 and 31. Match the displayed labels, including both printed triples.
  [optionKey("緊張；不安；拉緊；張力"), optionKey("緊張")],
  [optionKey("不平常的；值得注意的；顯著的"), optionKey("非凡的")],
  [optionKey("然而；雖然如此"), optionKey("但是")],
  [optionKey("然而；無論如何；究竟怎樣；可是"), optionKey("但是")],
  [optionKey("誤解；誤會"), optionKey("誤會")],
  [optionKey("每年的；一年一度的；一年一次；每年"), optionKey("每年")],
  [optionKey("年刊；年報；每年的；一年一次的"), optionKey("每年")],
  [optionKey("意外的；偶然的；非主要的；附屬的"), optionKey("意料不到的")],
  // U04 pp. 34, 36, 38 and 42. Each set uses the full labels shown in a quiz.
  [optionKey("本質上；基本上"), optionKey("基本上")],
  [optionKey("熟練的；巧妙的"), optionKey("熟練的")],
  [optionKey("精通的"), optionKey("熟練的")],
  [optionKey("熟練（於某種才藝）的；有造詣的"), optionKey("熟練的")],
  [optionKey("哲學家；哲人；思想開創人；達觀的人"), optionKey("思想家")],
  [optionKey("分配；指派；賦值；功課；任務"), optionKey("課堂作業")],
  [optionKey("（名詞）部長；牧師；公使；（另有動詞用法）服侍"), optionKey("牧師")],
  // U05 pp. 43–50. Keep the dictionary labels and compare the full translations.
  [optionKey("忙碌的；熱鬧的；沒空的；使忙"), optionKey("忙碌的")],
  [optionKey("估計；判斷；評價"), optionKey("評價；預算")],
  [optionKey("除去；排除；剔除；消除"), optionKey("殲滅")],
  [optionKey("連根拔除；剷除"), optionKey("殲滅")],
  [optionKey("殲滅；淘汰"), optionKey("殲滅")],
  [optionKey("示範；實證；示教；實物教授"), optionKey("試聽帶；示範（是 demonstration 的簡寫）")],
  [optionKey("競爭者；爭辯者"), optionKey("競爭者")],
  [optionKey("不合適的"), optionKey("不適當的")],
  // U05 pp. 45–50. The shared sense can appear inside a longer cross-level label.
  [optionKey("因此；所以"), optionKey("因此")],
  [optionKey("因此；從此"), optionKey("因此")],
  [optionKey("如此；因此；到如此程度"), optionKey("因此")],
  [optionKey("相應地；因此；於是"), optionKey("因此")],
  [optionKey("最後；終於"), optionKey("最後")],
  [optionKey("不適當的；不妥當的"), optionKey("不適當的")],
  [optionKey("頑皮的；沒規矩的；不適當的；下流的"), optionKey("不適當的")],
  // U06 pp. 56, 59, 64 and 66. Keep full dictionary labels distinct from printed glosses.
  [optionKey("加強的；內涵的；集中的；加強器"), optionKey("集中的")],
  [optionKey("大量地；很多地；大半地"), optionKey("主要地")],
  [optionKey("（動詞）解決；決定；分解；使分解；（名詞）決心"), optionKey("決心；果斷；判定；測定")],
  [optionKey("同事；同僚"), optionKey("同事")],
  [optionKey("提議；計劃；求婚；提案"), optionKey("（尤指商業上的）提議／案")],
  // U07 pp. 67–68 explicitly pairs contented with satisfied.
  [optionKey("感到滿足的"), optionKey("滿足的")],
  // U07 pp. 74 and 76–77. The dictionary also uses the cooperate label for cooperation.
  [optionKey("合作；協力；配合"), optionKey("合作")],
  [optionKey("合作；勾結；通敵賣國者；奸細"), optionKey("合作")],
  [optionKey("（名詞）手冊；指南；（形容詞）手的；手動的；體力的"), optionKey("手冊；指南")],
  [optionKey("吵架；反目；怨言；方頭鑿"), optionKey("爭吵；口角")],
  [optionKey("使更新；使恢復；復興；修補"), optionKey("更新")],
  // U08 pp. 79–80, 85, 87 and 89. Compare complete dictionary labels only.
  [optionKey("卓越的；顯著的；突出的；凸出的"), optionKey("重要的；有影響力的")],
  [optionKey("事件；事變；小事；附帶的"), optionKey("附帶的")],
  [optionKey("精準地；正好地"), optionKey("精確地")],
  [optionKey("必定地"), optionKey("絕對地")],
  [optionKey("顧問；勸告者；指導教師"), optionKey("顧問；徵詢意見者；顧問醫師")],
  [optionKey("隔絕的；孤立的"), optionKey("與世隔絕的")],
  [optionKey("福利；安寧；幸福；福利事業"), optionKey("福祉")],
  // U08 p. 85 lists absolutely under definitely. Use the dictionary labels even in U12.
  [optionKey("絕對；非常"), optionKey("絕對地")],
  // U09 pp. 91, 95 and 97–99. Compare complete dictionary labels only.
  [optionKey("不停的"), optionKey("持續不斷的；繼續的；連續的")],
  [optionKey("持續不斷地"), optionKey("不停地")],
  [optionKey("證人；目擊者；證據；證詞"), optionKey("目擊者")],
  [optionKey("跋扈的；頤指氣使的"), optionKey("跋扈的")],
  [optionKey("支配；佔優勢"), optionKey("統治；支配")],
  [optionKey("永久的；不變的；固定的；持久的"), optionKey("永遠的")],
  [optionKey("堡壘；要塞；易貨站；設要塞保衛"), optionKey("要塞")],
  [optionKey("（形容詞）原始的；上古的；簡陋的；（另有名詞用法）原始人；早期藝術家"), optionKey("原始的")],
  // U09 p. 91 distinguishes interruptions, but both dictionary labels include 連續的 and 繼續的.
  [optionKey("連續的；繼續的；連續不斷的"), optionKey("持續不斷的；繼續的；連續的")],
  // U10 pp. 101–109: compare the full labels, including verb and noun fallbacks.
  [optionKey("缺點；不利；壞處"), optionKey("缺點")],
  [optionKey("異議；反對；不喜歡；缺點"), optionKey("缺點")],
  [optionKey("否則；不同地；別的方式"), optionKey("不同地")],
  [optionKey("令人不安的"), optionKey("令人煩惱的")],
  [optionKey("令人擔憂的"), optionKey("令人煩惱的")],
  [optionKey("預知；預言；預報"), optionKey("預言")],
  [optionKey("預言；預報；預測"), optionKey("預言")],
  [optionKey("強迫；執行；堅持；予以強制執行；強制"), optionKey("實施；執行")],
  [optionKey("時代；紀元；時期"), optionKey("時代")],
  [optionKey("依賴他人者；依賴的；從屬的"), optionKey("扶養親屬；眷屬（英式拼法）")],
  [optionKey("邏輯；邏輯學；推理的方法；推理"), optionKey("推理")],
  [optionKey("殘忍的；野蠻的；不講理的"), optionKey("不講理的")],
  [optionKey("准許進入；入場費；錄用；承認"), optionKey("（常指實際或實體的）進入（非抽象的進入）")],
  // judgment shares 判斷 with estimate, while estimation only shares 評價 with estimate.
  [optionKey("裁判；宣告；判決書；判斷；審判"), optionKey("估計；判斷；評價")],
  // inspired and prominent share 卓越的. The separate eminent reading is still available.
  [optionKey("受到啟發的；卓越的"), optionKey("卓越的；顯著的；突出的；凸出的")],
  // U10 pp. 106–107 pairs these adjectives, even when the dictionary lists the noun first.
  [optionKey("綜合體；情結；絡合物；複雜的"), optionKey("複雜的")],
  [optionKey("可靠的；可信賴的；確實的"), optionKey("可靠的；穩定的")],
  // #134 and #136: keep the existing troublesome/disgusting and dependable/reliable pairs.
  [optionKey("討厭的；煩人的"), optionKey("麻煩的；令人討厭的")],
  [optionKey("可靠的；可信的；真正的；被認證的"), optionKey("可靠的；穩定的")],
  [optionKey("忠實的；詳確的；可靠的；信徒"), optionKey("可靠的；穩定的")],
  [optionKey("無慮的；安心的；安全的；可靠的；（動詞）獲得"), optionKey("可靠的；穩定的")],
  // U11 pp. 115–116 and 120–121. Compare complete dictionary labels only.
  [optionKey("津貼；零用錢；限額；折扣"), optionKey("零用錢（英）")],
  [optionKey("不幸的；倒楣的"), optionKey("不幸的")],
  [optionKey("想像的；虛構的；假想的"), optionKey("虛構的")],
  [optionKey("有想像力的；想像的；虛構的"), optionKey("虛構的")],
  [optionKey("可從中得到樂趣的；令人愉快的"), optionKey("有娛樂性；令人愉快的")],
  [optionKey("隨和的；令人愉快的；同意的；合適的"), optionKey("有娛樂性；令人愉快的")],
  [optionKey("令人愉快的；可愛的"), optionKey("有娛樂性；令人愉快的")],
  [optionKey("易碎的；脆的；脆弱的"), optionKey("虛弱的")],
  [optionKey("不牢固的；弱的；虛弱的；軟弱的；薄弱的；不擅長的；（茶等）淡的"), optionKey("虛弱的")],
  // U12 pp. 123–135. Compare complete dictionary labels only.
  [optionKey("焦慮；憂慮；令人焦慮的事"), optionKey("憂慮")],
  [optionKey("戰慄；顫抖；憂慮；搖晃"), optionKey("憂慮")],
  [optionKey("恢復；復原；痊癒；重獲"), optionKey("復元")],
  [optionKey("名譽；名聲；聲望；公認證據"), optionKey("名譽（不可數）")],
  [optionKey("撤回；取回；撤消；使撤退"), optionKey("提款；撤退；收回")],
  [optionKey("隱居；引退；退役；退休；撤退"), optionKey("提款；撤退；收回")],
  [optionKey("休息寓所；撤退；隱居；退避"), optionKey("提款；撤退；收回")],
  [optionKey("巨大的；龐大的"), optionKey("巨大的")],
  [optionKey("巨人般的；巨大的"), optionKey("巨大的")],
  [optionKey("多山的；如山的；巨大的"), optionKey("巨大的")],
  [optionKey("巨大的；非常的；可怕的"), optionKey("巨大的")],
  [optionKey("巨大的；廣大的；非常的；大量的"), optionKey("巨大的")],
  [optionKey("感激之情"), optionKey("感激")],
  [optionKey("感激；賞識；鑑別；漲價"), optionKey("感激")],
  [optionKey("感謝"), optionKey("感激")],
  [optionKey("親切的；慈善的"), optionKey("親切的")],
  // U12 p. 131: manners uses manner. Keep 禮貌, 方式 and 親切的 as separate overlaps.
  [optionKey("禮貌；謙恭；好意；優待"), optionKey("樣子；禮貌；風格；方式")],
  [optionKey("樣子；禮貌；風格；方式"), optionKey("種類；性質；方式；親切的")],
  [optionKey("種類；性質；方式；親切的"), optionKey("親切的")],
  [optionKey("友好的；親切的；互助的；友善地"), optionKey("親切的")],
  [optionKey("愉快的；可愛的；活潑的；親切的"), optionKey("親切的")],
  [optionKey("少年；少年讀物；少年的；不成熟的"), optionKey("不成熟的")],
  [optionKey("早產的；過早的；不成熟的；早產兒"), optionKey("不成熟的")],
  [optionKey("精確；正確；準確度"), optionKey("準確")],
  [optionKey("持久的；永久的"), optionKey("永久的；不變的；固定的；持久的")],
  [optionKey("持久的；耐用的"), optionKey("永久的；不變的；固定的；持久的")],
  [optionKey("可接受的；合意的；可忍受的"), optionKey("可忍受的")],
  [optionKey("貴族；高貴的；高尚的；貴族的"), optionKey("貴族的")],
  // U13 pp. 137–148: retain the printed readings and compare full option labels.
  [optionKey("人；人類；人類的；似人類的；人性的"), optionKey("人類")],
  [optionKey("人類；（mankind 另可指）男性"), optionKey("人類")],
  [optionKey("人性；人類；博愛"), optionKey("人類")],
  [optionKey("男人；人類；人；為...配備人手"), optionKey("人類")],
  [optionKey("生物；人類；不免一死的；人類的"), optionKey("人類")],
  [optionKey("人道的；人道主義者"), optionKey("人道的")],
  [optionKey("悲傷；哀惜；不幸；懊悔"), optionKey("悲傷")],
  [optionKey("忠貞；忠誠；忠實；忠心"), optionKey("忠誠")],
  [optionKey("評估；評價；賦值"), optionKey("評估")],
  [optionKey("評估；估價；求值；鑑定"), optionKey("評估")],
  [optionKey("估定；對...徵稅；評定；估計；評估"), optionKey("評估")],
  [optionKey("累人的；煩人的"), optionKey("累人的")],
  [optionKey("疲乏；疲勞；使疲勞；使心智衰弱"), optionKey("疲勞")],
  [optionKey("神祕的；難解的；不可思議的"), optionKey("神祕的")],
  [optionKey("神話的；虛構的"), optionKey("虛構的")],
  [optionKey("錯誤；誤會；犯錯；誤認"), optionKey("犯錯")],
  [optionKey("閒聊；隨筆；流言；愛講閒話的人"), optionKey("閒聊")],
  [optionKey("戴在頭上的收話器；耳機；頭載數話器；聽筒；頭戴式受話器（headphone的複數形式）"), optionKey("耳機；聽筒")],
  [optionKey("電話；電話機；打電話；受話器；耳機"), optionKey("耳機；聽筒")],
  [optionKey("衛兵；禁衛軍；救生員"), optionKey("救生員")],
  // U13 p. 144: noxious shares 有害的 and 有毒的. Only noxious belongs to both groups.
  [optionKey("有害的；有毒的"), optionKey("有害的；傷害的")],
  [optionKey("毀滅性的；破壞的；有害的；毀壞的"), optionKey("有害的；傷害的")],
  [optionKey("淘氣的；有害的；惡作劇的；胡攪的"), optionKey("有害的；傷害的")],
  [optionKey("有毒的；中毒的；毒物的"), optionKey("有害的；有毒的")],
  [optionKey("有毒的；惡毒的；討厭的"), optionKey("有害的；有毒的")],
  // U13 p. 146: each label keeps its own key and one direct group key.
  // 奢侈 links luxury and extravagance. Do not extend 浪費 to luxury or luxurious.
  [optionKey("奢侈；豪華；奢侈的；豪華的"), optionKey("奢侈的；浪費的")],
  [optionKey("豪華的；奢侈的；放縱的"), optionKey("奢侈的；浪費的")],
  [optionKey("奢侈的；浪費的"), optionKey("奢侈；浪費")],
  [optionKey("奢侈；浪費"), optionKey("奢侈；豪華；奢侈的；豪華的")],
  [optionKey("大方的；豐富的；浪費的；浪費"), optionKey("奢侈；浪費")],
  [optionKey("花費；浪費；度過；消耗"), optionKey("奢侈；浪費")],
  [optionKey("浪費；廢物；損耗；消耗"), optionKey("奢侈；浪費")],
  [optionKey("瑣事；少量；浪費；開玩笑"), optionKey("奢侈；浪費")],
  // U14 pp. 149–159: clarification overlaps both meanings without joining clear and explain.
  [optionKey("有限的；有窮的；限定的；有限物"), optionKey("有限的")],
  [optionKey("誇大；誇張"), optionKey("過於誇大")],
  [optionKey("放大；擴大；讚美；誇大"), optionKey("過於誇大")],
  [optionKey("仁慈；寬恕；慈悲；憐憫"), optionKey("仁慈")],
  [optionKey("岩石的；多石的；像岩石的；無情的；艱難的；不順利的"), optionKey("無情的")],
  [optionKey("無情的；冷酷的；殘酷的"), optionKey("無情的")],
  [optionKey("無情的；殘忍的；毫不留情的；徹底的"), optionKey("無情的")],
  [optionKey("摩擦；困難；障礙；磨損處"), optionKey("障礙")],
  [optionKey("水壩；障礙；控制；築壩"), optionKey("障礙")],
  [optionKey("障礙；柵欄；勢壘；阻片"), optionKey("障礙")],
  [optionKey("障礙；妨害物；阻礙"), optionKey("障礙")],
  [optionKey("障礙；困難；不利條件；加障礙於"), optionKey("障礙")],
  [optionKey("樹籬；障礙；套頭交易；用樹籬圍"), optionKey("障礙")],
  [optionKey("障礙；跳欄；臨時活動籬笆；用籬笆圍"), optionKey("障礙")],
  [optionKey("想象力；幻想；喜好；想象的"), optionKey("幻想")],
  [optionKey("視覺；眼光；視力；幻想"), optionKey("幻想")],
  [optionKey("幻想；想象的產物"), optionKey("幻想")],
  [optionKey("幻影；錯覺；幻想"), optionKey("幻想")],
  [optionKey("（首席）伴娘"), optionKey("伴娘")],
  [optionKey("澄清；闡明；使明晰"), optionKey("澄清；說明")],
  [optionKey("清楚的；明確的；清澈的；晴朗的；清晰地；（動詞）清理；清空；澄清"), optionKey("澄清；說明")],
  [optionKey("澄清；說明"), optionKey("解釋；說明")],
  [optionKey("說；講；念；說明"), optionKey("解釋；說明")],
  [optionKey("描述；說明；種類；說明書(物品)"), optionKey("解釋；說明")],
  [optionKey("陳述；說明；狀態；州；國家"), optionKey("解釋；說明")],
  [optionKey("解釋；說明；辯解；表明"), optionKey("解釋；說明")],
  [optionKey("註釋；評論；說明；評註"), optionKey("解釋；說明")],
  [optionKey("宣告；說明；宣佈"), optionKey("解釋；說明")],
  [optionKey("詳列；指定；說明"), optionKey("解釋；說明")],
  [optionKey("說明；字幕；標題；加上標題"), optionKey("解釋；說明")],
  [optionKey("照明；用燈裝飾；闡明；說明"), optionKey("解釋；說明")],
  [optionKey("說故事；說明；敘述"), optionKey("解釋；說明")],
  [optionKey("陳述；聲明；說明；（銀行等的）對帳單"), optionKey("解釋；說明")],
  // U14 p. 150 gives both verbs 吹牛. U16 pp. 178–179 uses both as headwords.
  [optionKey("吹牛；自誇；誇口說；自恃有"), optionKey("吹牛")],
  // U15 pp. 162–171: adopt and adoption each carry both keys. Keep 採用 and 收養 distinct.
  [optionKey("無條件的；無限制的；絕對的；無保留的"), optionKey("無限制的")],
  [optionKey("無限；神；無窮的；無限的"), optionKey("無窮的")],
  [optionKey("不安地；不停地"), optionKey("不停地")],
  [optionKey("坐不住的；坐立不安的；得不到休息的"), optionKey("坐立不安的；急躁的")],
  [optionKey("坐立不安的；急躁的"), optionKey("易怒的；急躁的；應激性的；過敏的")],
  [optionKey("正確的；合適的；改正；訂正"), optionKey("改正")],
  [optionKey("治療；治癒；治療法；改正"), optionKey("改正")],
  [optionKey("改革；改正；改造；改過"), optionKey("改正")],
  [optionKey("改進；修補；好轉；修改"), optionKey("修改")],
  [optionKey("修改；改善；改良；改過自新"), optionKey("修改")],
  [optionKey("校訂；修正；改樣；校正"), optionKey("修正")],
  [optionKey("校訂；修正；修訂本；修訂版"), optionKey("修正")],
  [optionKey("修正；變更；修飾；緩和"), optionKey("修正")],
  [optionKey("勝利者；勝利的"), optionKey("勝利的")],
  [optionKey("採用；正式通過；收養；接受"), optionKey("採用；採納；收養")],
  [optionKey("採用；採納；收養"), optionKey("採用；正式通過；收養；接受")],
  [optionKey("介紹；引入；採用；輸入"), optionKey("採用；採納；收養")],
  [optionKey("介紹；傳入；採用；初步；引言；序"), optionKey("採用；採納；收養")],
  [optionKey("使緊密聯繫；使附屬；接納；收養"), optionKey("採用；正式通過；收養；接受")],
  [optionKey("價值；財產；值...的；值得的"), optionKey("有報酬的；值得的")],
  [optionKey("（形容詞）有價值的；可敬的；值得的；（另有名詞用法，常帶詼諧）傑出人物"), optionKey("有報酬的；值得的")],
  // U15 p. 166: a bare 重複的 is also correct for the more specific adjective.
  [optionKey("（工作、動作等以乏味方式）重複的"), optionKey("重複的；屢次的")],
  // U16 pp. 173–179: attractive is 迷人的 in print and includes 有魅力的 on the card.
  [optionKey("（名詞）種類；方式；品質；態度；（動詞）整理；分類"), optionKey("分類")],
  [optionKey("種類；類項；分類"), optionKey("分類")],
  [optionKey("分類；分級；分粒"), optionKey("分類")],
  [optionKey("分類；歸類；分等；分級"), optionKey("分類")],
  [optionKey("將……分類"), optionKey("分類")],
  [optionKey("崩潰；倒塌；虛脫；瓦解"), optionKey("倒塌")],
  [optionKey("人造的；假的；非原地產的；人工的"), optionKey("人造的")],
  [optionKey("合成物質；綜合(性)的；人造的；合成的"), optionKey("人造的")],
  [optionKey("努力；成就"), optionKey("流汗；努力")],
  [optionKey("（名詞）鬥爭；努力；奮鬥；掙扎；難事；（動詞）努力；奮鬥；掙扎"), optionKey("流汗；努力")],
  [optionKey("勞動；努力；工作；勞工"), optionKey("流汗；努力")],
  [optionKey("努力；奮鬥；鬥爭"), optionKey("流汗；努力")],
  [optionKey("努力；盡力"), optionKey("流汗；努力")],
  [optionKey("（動詞）處罰；懲罰；嚴厲對待；（相關名詞 punishment）刑罰；罰"), optionKey("懲罰")],
  [optionKey("訓練；紀律；懲罰"), optionKey("懲罰")],
  [optionKey("處罰；懲罰；嚴厲對待；刑罰；罰"), optionKey("懲罰")],
  [optionKey("鬆緊帶；橡皮筋；有彈性的；能伸縮的"), optionKey("橡皮筋")],
  [optionKey("富有魅力的；迷人的"), optionKey("迷人的")],
  [optionKey("吸引人的；有魅力的；有吸引力的；有迷惑力的"), optionKey("迷人的")],
  [optionKey("有魅力的"), optionKey("迷人的")],
  // U21 pp. 225–233: keep 禮貌 separate from 方式, and 下流的 separate from 不適當的.
  [optionKey("失事；殘骸；破壞；使失事"), optionKey("殘骸")],
  [optionKey("禮貌"), optionKey("樣子；禮貌；風格；方式")],
  [optionKey("笨拙的；棘手的；不熟練的；令人尷尬的"), optionKey("棘手的")],
  [optionKey("頑固的；不聽話的；執拗的；棘手的"), optionKey("棘手的")],
  [optionKey("狡猾的；機敏的；棘手的；難處理的"), optionKey("棘手的")],
  [optionKey("慣用語；詞組；成語；措詞；（動詞）以言語表達；措辭"), optionKey("措詞")],
  [optionKey("盜竊；失竊；盜竊罪；贓物"), optionKey("盜竊")],
  [optionKey("粗糙的；下等的；粗俗的；粗略的"), optionKey("粗俗的；下流的")],
  [optionKey("粗俗的；下流的"), optionKey("頑皮的；沒規矩的；不適當的；下流的")],
  [optionKey("污穢的；下流的；險惡的"), optionKey("頑皮的；沒規矩的；不適當的；下流的")],
  [optionKey("香的；多香料的；辛辣的；下流的"), optionKey("頑皮的；沒規矩的；不適當的；下流的")],
  [optionKey("本能的；天生的；直覺的"), optionKey("直覺的")],
  // U22 pp. 236–244: copter and whirlybird share 直昇機, motherland and fatherland share 祖國.
  [optionKey("數字；價格；圖形；形狀"), optionKey("（從 0 到 9 的任何一個）數字")],
  [optionKey("數；數字；數目；號碼"), optionKey("（從 0 到 9 的任何一個）數字")],
  [optionKey("勤勉的；用功的"), optionKey("勤勞的")],
  [optionKey("勤奮的"), optionKey("勤勞的")],
  [optionKey("努力的"), optionKey("勤勞的")],
  [optionKey("厭惡；嫌惡；令人厭惡；使作嘔"), optionKey("使噁心；使厭惡")],
  [optionKey("令人厭惡的（修飾事物）"), optionKey("令人作嘔的")],
  [optionKey("（形容詞）有病的；不舒服的；噁心的；厭倦的（sick of）；（the sick，形容詞名詞化）病人"), optionKey("令人作嘔的")],
  [optionKey("差勁的；糟糕的；污穢的；噁心的；生蝨的"), optionKey("令人作嘔的")],
  [optionKey("衣衫襤褸的；低劣的；破舊的；吝嗇的"), optionKey("吝嗇的")],
  [optionKey("（讀音 /ˈstɪndʒi/）小氣的；吝嗇的；缺乏的；（另一讀音 /ˈstɪŋi/，非正式）有刺的（指會刺痛、能蜇人的）"), optionKey("吝嗇的")],
  [optionKey("緊的；密封的；吝嗇的；嚴厲的"), optionKey("吝嗇的")],
  [optionKey("表示；意指；打算；對某人重要；低劣的；卑賤的；簡陋的；吝嗇的；刻薄的"), optionKey("吝嗇的")],
  [optionKey("直升機；由直升機運送；乘直升機"), optionKey("直昇機")],
  [optionKey("直昇機（非正式說法）"), optionKey("直昇機")],
  [optionKey("水族館；水族箱；養魚池；水草缸；培養缸"), optionKey("（小型如碗狀的）魚缸")],
  [optionKey("陸地；地面；地界；地產；祖國；降落"), optionKey("祖國")],
  [optionKey("本國；故國；祖國；故鄉"), optionKey("祖國")],
  // U23 pp. 247–256: tricky keeps its U21 棘手的 mapping. Its 狡猾的 peers only share the direct label.
  [optionKey("眼鏡；雙筒望遠鏡；玻璃（glass的複數形式）；格拉斯"), optionKey("雙筒望遠鏡（恆用複數）")],
  [optionKey("快艇；遊艇；駕遊艇；乘遊艇"), optionKey("遊艇")],
  [optionKey("奸詐的"), optionKey("狡猾的；機敏的；棘手的；難處理的")],
  [optionKey("狡猾的"), optionKey("狡猾的；機敏的；棘手的；難處理的")],
  [optionKey("（形容詞）狡猾的；巧妙的；（美式）可愛的；（名詞）狡猾；狡詐"), optionKey("狡猾的；機敏的；棘手的；難處理的")],
  [optionKey("狡猾的；詭密的；俏皮的；偷偷摸摸的"), optionKey("狡猾的；機敏的；棘手的；難處理的")],
  [optionKey("敏銳的；精細的；狡猾的；稀薄的"), optionKey("狡猾的；機敏的；棘手的；難處理的")],
  [optionKey("漂亮的；優美的；機靈的；狡猾的；（副詞）相當地"), optionKey("狡猾的；機敏的；棘手的；難處理的")],
  [optionKey("斑紋；條紋；紋"), optionKey("條紋；痕")],
  [optionKey("礦工；開礦機；坑道工兵"), optionKey("礦工")],
  [optionKey("獨木舟；輕舟；乘獨木舟；用獨木舟運"), optionKey("（愛斯基摩人用的）獨木舟")],
  [optionKey("（名詞）蜂房；蜂巢；鬧區；蜜蜂羣；（動詞）進入蜂房；將蜜蜂收進蜂房；儲藏"), optionKey("蜂巢")],
  // U24 pp. 259–266: preserve the distinct personal and material senses behind nuisance and pest.
  [optionKey("非法的"), optionKey("不合法的")],
  [optionKey("貧窮的；貧困的；生活艱苦的；極需關懷／情感支持的"), optionKey("貧困的")],
  [optionKey("貧窮的；貧乏的；不幸的；可憐的；差的"), optionKey("貧困的")],
  [optionKey("令人不快的；侮辱的；攻擊性的；攻擊的；（名詞）進攻；攻勢"), optionKey("使人不愉快的")],
  [optionKey("兇手；殺人者；謀害者；謀殺犯"), optionKey("殺手")],
  [optionKey("刺客"), optionKey("殺手")],
  [optionKey("懊悔；自責"), optionKey("悲傷；哀惜；不幸；懊悔")],
  [optionKey("遺憾；後悔；悔恨；抱歉"), optionKey("悲傷；哀惜；不幸；懊悔")],
  [optionKey("令人討厭之物；有害之物；害蟲；瘟疫"), optionKey("令人討厭的人或事物")],
  [optionKey("令人討厭的人；激浪；槍膛；孔；（動詞）使厭煩；鑽孔"), optionKey("令人討厭的人或事物")],
  [optionKey("煩惱；打擾；可厭之事；使人煩惱的事物"), optionKey("令人討厭的人或事物")],
  [optionKey("爬；徐行；蠕動；蔓延；（名詞）令人不快的人；緩慢移動或變形"), optionKey("令人討厭的人或事物")],
  [optionKey("滋養的；營養的；有營養的"), optionKey("營養的")],
  [optionKey("營養的；滋養的；營養物；滋養物"), optionKey("營養的")],
  // U04 p. 33, U12 p. 135 and U13 p. 140. Keep the existing faithful and noble links one hop away.
  [optionKey("忠誠的；忠實的；忠貞的"), optionKey("忠實的；詳確的；可靠的；信徒")],
  [optionKey("忠實的"), optionKey("忠實的；詳確的；可靠的；信徒")],
  [optionKey("真實的；正確的；忠誠的；可靠的；（副詞）準確地；（動詞）校準"), optionKey("忠實的；詳確的；可靠的；信徒")],
  [optionKey("有品德的；清高的"), optionKey("貴族；高貴的；高尚的；貴族的")],
  // U05 p. 53: both full dictionary labels also contain the printed 儘管.
  [optionKey("輕視；憎恨；雖然；儘管"), optionKey("儘管")],
  [optionKey("雖然；儘管"), optionKey("儘管")],
  // LV3 U03 pp. 24, 28 and 30–32. Match whole option labels only.
  [optionKey("可恥的；丟臉的；不道德的；淫猥的"), optionKey("不道德的")],
  [optionKey("尤其，特別地"), optionKey("特別地")],
  [optionKey("尤其；特別；格外"), optionKey("特別地")],
  [optionKey("農業；農學"), optionKey("農業")],
  [optionKey("可怕的；恐怕的；擔心的"), optionKey("擔心的")],
  [optionKey("凌亂的；邋遢的；粗心的；泥濘的；潮溼的"), optionKey("凌亂的")],
  // The full anxious label shares one reading with each of two distinct options.
  // Keys are one hop only, so 憂慮的 and 渴望的 can still appear together.
  [optionKey("憂慮的"), optionKey("憂慮的；發愁的；渴望的")],
  [optionKey("憂慮的；發愁的；渴望的"), optionKey("渴望的")],
  [optionKey("熱心的；渴望的；熱望的"), optionKey("渴望的")],
  [optionKey("飢餓的；荒年的；渴望的；不毛的"), optionKey("渴望的")],
  [optionKey("口渴的；渴望的；乾燥的"), optionKey("渴望的")],
  // LV3 U04 p.33: the full sometimes card includes the same adverb reading.
  [optionKey("（副詞）有時；偶爾；（另列形容詞用法）以前的；偶爾的；（原摘要其他對應待核）某一時間的"), optionKey("偶爾")],
  // LV3 U03, U08–10, U14–18 and U21–24. These whole labels share readings,
  // even where the same two meanings are printed in reverse order.
  [optionKey("除……之外；而且；此外；（古副詞義）在旁邊"), optionKey("此外；而且")],
  [optionKey("而且；此外"), optionKey("此外；而且")],
  [optionKey("裝飾；裝飾品"), optionKey("裝飾")],
  [optionKey("請求；需要；申請書；要求"), optionKey("需要；要求")],
  [optionKey("調查；審查；調查研究"), optionKey("調查；審查")],
  [optionKey("剛剛；幾乎不；勉強是"), optionKey("幾乎不")],
  [optionKey("幾乎不；簡直不；一定不；僅僅"), optionKey("幾乎不")],
  // LV4 merely (僅僅) is the last reading of the full scarcely label. Link it to that
  // label, not to 幾乎不, so merely can still appear beside barely and hardly.
  [optionKey("僅僅"), optionKey("幾乎不；簡直不；一定不；僅僅")],
  [optionKey("消失；不見；成為零"), optionKey("消失；不見")],
  [optionKey("生動的；鮮明的；鮮豔的；活潑的"), optionKey("活潑的；鮮明的；生動的")],
  [optionKey("漫遊；閒逛；徜徉；漫步"), optionKey("閒逛；漫步")],
  [optionKey("驚異；驚愕；使人驚異的事物"), optionKey("驚愕；驚異")],
  [optionKey("旅館；客棧；住旅館"), optionKey("旅館；客棧")],
  [optionKey("在戶內；戶內的；室內的"), optionKey("戶內的；室內的")],
  [optionKey("監牢；監獄；拘留所；監禁"), optionKey("監獄；監禁；拘留所")],
  [optionKey("行李；皮箱"), optionKey("行李")],
  [optionKey("帶子；線；鞋帶；領帶；綁；束；（比分）平手"), optionKey("領帶")],
  [optionKey("污染；弄髒；玷污"), optionKey("污染；玷污")],
  [optionKey("美髮師；理髮師"), optionKey("理髮師")],
  // LV3 shared readings on pp. 30, 76, 93, 96, 102, 120, 133, 158, 169, 182, 187, 201 and 203.
  [optionKey("拖；拖繩；拖輪；拉"), optionKey("拉；拖；拔；牽")],
  [optionKey("在下面；在……下方；低於（程度／數量）"), optionKey("在下面；在...的下面")],
  [optionKey("停止；立定；休息；使停止"), optionKey("停止；車站；逗留；填塞")],
  [optionKey("入口；進入點；入場；入學；進入許可／權利"), optionKey("登錄；條目；進入；入口")],
  [optionKey("間隔時間；其時；其間"), optionKey("其時；其間；同時；於此時")],
  [optionKey("（形容詞）神的；神聖的；非凡的；（另有名詞用法）神學家"), optionKey("神聖的；聖潔的；至善的；神聖的東西")],
  [optionKey("神聖的；獻給上帝的；莊嚴的；祭祀的"), optionKey("神聖的；聖潔的；至善的；神聖的東西")],
  [optionKey("有價值的；貴重的；寶貴的；可估價的"), optionKey("寶貴的；珍貴的；過於精緻的；珍愛的；（非正式副詞）非常；極其")],
  [optionKey("奇蹟；驚奇；驚愕；想知道"), optionKey("奇蹟；奇事")],
  [optionKey("可怕的；令人恐懼的；極壞的"), optionKey("可怕的；糟透的；極討厭的")],
  [optionKey("可怕的；糟糕的；令人不適的；令人敬畏的／莊嚴的；（古語）虔敬的"), optionKey("可怕的；糟透的；極討厭的")],
  [optionKey("跳躍；劇增；急變；被越過之物"), optionKey("跳躍；跳動；暴漲；驚跳")],
  [optionKey("勇敢的；大膽的；有膽量的"), optionKey("勇敢的；美好的；華麗的；勇敢者")],
  [optionKey("怯懦的；懦弱的；膽小的"), optionKey("膽小的；羞怯的")],
  [optionKey("走廊；迴廊；人口密集地帶"), optionKey("門廳；玄關；走廊")],
  // U19 pp. 211–212: only group complete labels sharing 有趣的 or the telegram sense.
  [optionKey("好笑的；有趣的"), optionKey("有趣的")],
  [optionKey("好笑的；有趣的；滑稽的；滑稽人物"), optionKey("有趣的")],
  [optionKey("可愛的；有趣的；美好的；令人愉快的"), optionKey("有趣的")],
  [optionKey("華美的；富有色彩的；有趣的"), optionKey("有趣的")],
  [optionKey("電線；電報；電信；鐵絲網"), optionKey("電報訊息")],
  [optionKey("電報；電報機；打電報；打電報給"), optionKey("電報訊息")],
  // The generic 雪橇 option can describe either vehicle. Their spelling answers stay separate.
  [optionKey("大型敞篷雪橇"), optionKey("雪橇")],
  // U21 p. 228 gives broke and penniless the same adjective gloss.
  [optionKey("一文不名的"), optionKey("身無分文的")],
  // U21 p. 231 vs U22 p. 237: only the full dictionary label includes 令人討厭的.
  [optionKey("麻煩的；令人討厭的"), optionKey("令人厭惡的（修飾事物）")],
  // U23 p. 248: avenge and revenge both allow 報仇.
  [optionKey("報仇；復仇；報復"), optionKey("報仇")],
  // U23 p. 252 distinguishes cyclone and tornado, but both dictionary labels start with 旋風.
  [optionKey("旋風；龍捲風；大雷雨"), optionKey("旋風；氣旋")],
]);

// A few labels need a second direct group, because their first group is already
// used by another set. These are still direct links: meaningKeys never follows them further.
export const secondaryConflictingLabels: ReadonlyMap<string, string> = new Map([
  // annoying and poisonous both read 討厭的. annoying keeps its troublesome group above,
  // and poisonous keeps its 有毒 group, so link annoying to the whole poisonous label.
  [optionKey("討厭的；煩人的"), optionKey("有毒的；惡毒的；討厭的")],
]);

// Keep the label itself and its direct groups. Do not follow a second link:
// two different senses of the same word need not overlap with each other.
function meaningKeys(word: WordRecord): string[] {
  const label = optionKey(word.meaningZh ?? "");
  const keys = [label];
  for (const group of [conflictingLabels.get(label), secondaryConflictingLabels.get(label)]) {
    if (group) keys.push(group);
  }
  return keys;
}

function optionForms(word: WordRecord): string[] {
  return [word.word, ...(word.wordVariants ?? [])].map(optionKey);
}

export function hasChoiceLabels(word: WordRecord): boolean {
  return !!optionKey(word.word) && !!optionKey(word.meaningZh ?? "");
}

/**
 * 干擾項生成：同等級 + 詞性有交集 + 意思不同，優先排除同字族
 * （避免 unite/unity 同題）。池不足時逐步放寬：先放掉詞性，再等級 ±1。
 */
export function pickDistractors(
  target: WordRecord,
  all: WordRecord[],
  n = 3,
  preferred: readonly WordRecord[] = [],
): WordRecord[] {
  if (n <= 0) return [];
  const picked: WordRecord[] = [];
  const usedIds = new Set([target.wordId]);
  const usedForms = new Set(optionForms(target).filter(Boolean));
  const meanings = new Set(meaningKeys(target));

  // Check at selection time so two candidates in the same shuffle cannot collide.
  function consider(w: WordRecord) {
    if (usedIds.has(w.wordId)) return;
    const keys = meaningKeys(w);
    if (!keys[0] || keys.some(key => meanings.has(key))) return;
    const forms = optionForms(w);
    if (!forms[0] || forms.some(form => usedForms.has(form))) return;
    picked.push(w);
    usedIds.add(w.wordId);
    for (const form of forms) if (form) usedForms.add(form);
    for (const key of keys) meanings.add(key);
  }

  for (const w of preferred) {
    consider(w);
    if (picked.length >= n) return picked;
  }

  const tiers: ((w: WordRecord) => boolean)[] = [
    (w) =>
      w.level === target.level &&
      posOverlaps(w, target) &&
      (!w.familyKey || w.familyKey !== target.familyKey),
    (w) => w.level === target.level && posOverlaps(w, target),
    (w) => w.level === target.level,
    (w) => Math.abs(levelNum(w.level) - levelNum(target.level)) <= 1,
    () => true,
  ];

  for (const tier of tiers) {
    const pool = shuffle(all.filter(w => w.meaningZh && !usedIds.has(w.wordId) && tier(w)));
    for (const w of pool) {
      consider(w);
      if (picked.length >= n) return picked;
    }
  }
  return picked;
}

export { shuffle };
