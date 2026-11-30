# LV3 U02：五題合理同義詞三態作答（2026-11-30）

依 [負責人已定案政策](https://github.com/chiehco/vocab-app/issues/60#issuecomment-7250224287) 實作：已知適用本題的合理同義詞不判錯，並告知本題練習的目標詞。
本批相依 #66 固定 head `a57f92e9b86ae7518f444788c257f13b5a13e131`；本機以 main `533dee0c8ea3424677ae54c2408eadceacabb439` 的程式／資料文字快照加上 #66 淨差異測試。開始及提交前核 #60、開放 PR、#66 討論及分支；未見同五題評分被接手。
#66 的 [PR CI](https://github.com/chiehco/vocab-app/actions/runs/46359958937)／[push CI](https://github.com/chiehco/vocab-app/actions/runs/46359950293) 均 completed/success。這是父批證據，不代表本批已驗收。

## 五題清單與來源

|題號末碼（CLOZE-ORIG-20260912-LV3U02-）|目標詞|已核合理替代|
|---|---|---|
|004|allow|permit|
|006|prohibit|ban|
|007|permission|consent|
|008|consent|permission|
|009|agreement|consent|

資料在 `src/features/direct/data/acceptedAlternativesLV3U02.json`，明列每題身分、目標義、英文題幹、完整句、替代答案、理由、[原始稽核 fixture](https://github.com/chiehco/vocab-app/blob/36179dc92418ce78d2835f2ff07dfd204c5d6068/docs/issue60/w2/lv3u02-permission-audit.fixture.json)、[獨立語言審核](https://github.com/chiehco/vocab-app/pull/63#issuecomment-7249621597) 及政策連結。006 使用 #66 已修訂的「抄襲隊伍取消資格」版本；ban 仍可填入，四選一依然以 prohibit 為正解。

只在精確 questionId、learningItemId、sourceType、目標字、目標義、答案、stem、sentenceEn 全部吻合且紀錄唯一時，向最終 runtime 練習題加上 acceptedAlternatives。拒絕未知 schema、draft、空來源、重複記錄／替代、空清單或與目標答案重複。題幹漂移、其他單元、變式、四選一不自動繼承；沒有從字庫 variants 或詞族推算同義詞。
評分函式只讀題目上的清單，不硬編五個單字或題號。原始教材及歷史稽核 fixture 不改；這份語言審核狀態不代表母表或正式發布批准。

## 三種結果與學生畫面

|answerOutcome|correct 相容欄|畫面／訂正|
|---|---|---|
|target|true|「答對了」；既有 answerForms 拼寫變體仍屬此類|
|alternative|true|「你的答案也成立」；說明合理同義詞不算錯，指出本題目標詞|
|incorrect|false|「這題答錯了，再練一次」；保留原有訂正行為|

同義詞紀錄保存輸入原文、三態結果及 alternativeReviewRef。既有 wrongQuestionIds 以 correct=false 選錯題，因此新同義詞作答不進錯題，且能依既有最新作答邏輯清除同題先前錯誤。四選一與填字仍各自記錄，沒有合併身份。
本輪及首答統計另列合理同義詞數，避免把所有成立答案都呈現成目標詞命中。正向音效沿用既有 correct=true 路徑，重開紀錄不重播或重新發獎。

## 保存、金幣及相容性

- 不變更題號、學習項目 ID、DB 索引、備份版本、既有作答或房屋里程碑。新增的 answerOutcome／alternativeReviewRef 皆為可選欄；沒有這些欄的舊紀錄依原 correct 顯示，不在讀取時重新評分或補發獎勵。
- 備份驗證三態與 correct 的一致性；同義詞必須帶非空審核引用，其他結果不得攜帶同義詞引用。不一致時在還原前拒絕，交易不改資料。
- 合理同義詞沿用現有「答對」金幣規則與同一交易／去重機制，未新增獎勵種類或重算舊金幣；實測單題現行 +5 規則、失敗回滾及重複送出只發一次。
- 合理同義詞的 houseGrowth 固定 none，schedulingApplied=false，不把它當目標詞認字／熟練證據。本五題在 U02，未改普通字卡、SRS 或其他單元的房屋邏輯。[全面小鎮入口整併](https://github.com/chiehco/vocab-app/issues/60#issuecomment-7250321841) 仍按既定時程另做，不能把 Direct 的四選一當認字。

## 實際測試

最終相關回歸：
```
npm test -- src/features/direct/acceptedAlternatives.test.ts src/features/direct/acceptedAlternativesScreen.test.tsx src/features/direct/lv3U02PermissionAudit.test.ts src/features/direct/recoveredUnitIntegration.test.ts src/features/direct/direct.test.ts src/features/direct/practiceModes.test.ts src/features/direct/practiceVariants.test.ts src/features/direct/singleTapAnswer.test.tsx src/features/rewards/store.test.ts --maxWorkers=1 --testTimeout=15000
```

**9 檔、86/86 通過**。包含五題各三態、大小寫／空白、錯詞／未列答案、既有拼寫變體、四選一不繼承、精確來源與審核／重複拒絕、保存與錯題清除、舊紀錄、備份往返及三種偽造結果拒絕、交易回滾與重複發獎防護。新增的實際 React + fake IndexedDB 畫面測試 15/15 包含五題各三態、送出按鈕、重開、三態標題、目標詞提醒、成立答案細項及不進錯題；不是靜態文字檢查。這些都包含在86項內，不重複加總。

完整 typecheck、lint（8 則既有警告，新檔無警告）通過；最終資料子目錄版本的 `npm run build` exit 0（含 tsc）。精簡副本未含完整圖卡／模板資產，保留 PWA glob 和 chunk 警告，只算編譯檢查，不是正式可發布資產包。

**失敗與修正亦保留**：第一次較廣的13檔執行為95通過／8失敗（103項）。其中4項因新答案 JSON 放在封存教材根目錄而觸發「不得多出來源檔」防護；已將新練習資料移到獨立 data 子目錄，沒有放寬／刪除歷史防護，最終 recoveredUnitIntegration 9/9 通過。另4項為既有 LV4 U17–U20 圖卡存在性測試，本機缺圖而未通過，沒有刪除斷言或假造圖片。本輪未再跑這四個缺圖案例、完整 Vitest 或 Python 全套；本批新 CI 結果須另記，不能沿用父批綠燈。
本輪未做真實瀏覽器、手機、PWA 更新、乾淨安裝或實體裝置驗收；DOM 測試不等於實機。

## 交接

本批依政策另開相依 draft，基底是 #66 分支，不擴寫原修訂追溯 PR；#63–#66 原先 squash／正式複核需求保留。
下一批先核本批 CI 與獨立程式／語言複核，補完整資產環境及手機／既有安裝驗收，再由負責人安排整鏈整理。尚未擴大其他題的同義詞，不以本五題宣稱一般英文自動語義評分已完成。
未 merge、部署、push main、批准未核母表或上傳個資。
