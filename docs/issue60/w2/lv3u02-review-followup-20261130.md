# LV3 U02 五題複核與禁止語境修正鏈收尾（2026-11-30）

本輪檢查時 main 為 `7e0f351d3cf32f2ef184f7ab29207171ed761bab`，#63 head 為 `36179dc92418ce78d2835f2ff07dfd204c5d6068`，修正鏈末端 #66 為 `98c8848ccdcb99b46986585c989a1987929d06f9`。
已讀 Issue #60 的 93 則留言索引、相關修正／審核／決策全文及 22 個開放 PR 的 head/base。#63 的 PR/push CI 45942654830、45942645791 均 success；#66 的 45979504955、45979478880 也均 success，屬本輪修改前的證據。

## 沿用既有修正，避免重複提交

#64–#66 已承接 006 的題前語境。#64 直接改封存 JSON 曾觸發來源防護；#65 恢復來源並改為精確 runtime 投影，#66 補上全陣列整合預期。本輪不重做這個改句，也不將它重複加進 #63。
現有 [獨立審核](https://github.com/chiehco/vocab-app/pull/63#issuecomment-7249621597) 已確認五組替換和新題幹的語言判讀，並要求補齊審核紀錄。本輪繼續更新原 #66 分支，#63 更新工作包說明；沒有新增相依 PR。

## 五組答案重新複核

本輪重新檢查句法、名詞搭配、語意及四個選項，與既有獨立角色的審核結果一致。本輪操作者不冒稱新的外部教師或獨立審核者；可查證的獨立角色審核是上列 2026-11-29 留言。

|題號末碼|目標／另一合理填字|複核理由與現有四選一|
|---|---|---|
|004|allow / permit|兩者皆能接 fresh air + to enter；permit 的較正式語域不使本句不自然。本單元另將 permit 作名詞教授，不代表英文中不能作動詞。attain、unify、stop 不能自然套進現有受詞 + to V 結構。|
|006|prohibit / ban|兩者能表示禁止 copying。新版下文取消抄襲隊伍資格，支持 prohibit；drill 不表示禁止、remain 不合此受詞結構、allow 意義與處分規則矛盾。ban 未出現在四選一中，但開放填字仍可成立。|
|007|permission / consent|ask for consent to record the interview 是合理的錄音授權請求。union、possessions、asylum 不是這裡的授權。|
|008|consent / permission|parental permission 在分享照片前的授權語境自然。wizard、technique、achievement 不能表達家長授權。|
|009|agreement / consent|gave their consent to the revised schedule 可自然表達成員同意。performance、management、paint 不合此搭配／語意。|

佐證：[Cambridge allow/permit 搭配](https://dictionary.cambridge.org/grammar/british-grammar/allow-permit-or-let)、[ban](https://dictionary.cambridge.org/dictionary/english/ban?q=bans)、[prohibit](https://dictionary.cambridge.org/dictionary/english/prohibit)、[consent](https://dictionary.cambridge.org/dictionary/english/consent)、[permission](https://dictionary.cambridge.org/dictionary/english/permission)。
辭典詞義／搭配支持上述分析；套用到這五個具體句子的可接受性仍是人工判讀，不是辭典對本題的批准。

006 的現行修訂句：
> The contest rules _____ copying another team's design; any team that copies is disqualified.

中譯：比賽規則禁止抄襲其他隊伍的設計；任何抄襲的隊伍都會被取消資格。

本批只確認既有四選一在修訂語境中選 prohibit；不宣稱開放填空只有唯一英文字詞，也未把情境逐選項解析接入畫面。

## 本輪實質修改：P2-1 審核依據可追溯

- LearningItem 增加可選的 `revisionReviewRef`。只在來源身分與三個原文欄位精確吻合時，由既有 U02 投影加上 [2026-11-29 獨立語言審核連結](https://github.com/chiehco/vocab-app/pull/63#issuecomment-7249621597)。
- 已帶其他修訂審核紀錄或原文有漂移的項目原樣返回，不覆蓋。原始封存 JSON、Word ID、題號、答案、review 及 provenance 均不改。
- 紀錄表示新句子的獨立語言審核依據，**不代表母表／照片核准、負責人正式批准或發布授權**。沒有新增 approved 值或自動發布。
- 測試確認只有修訂項帶入此連結，原始資料沒有連結、原 review/provenance 保留、既有其他審核或文字漂移不覆蓋。歷史整合測試仍獨立構建完整 178 項預期，不呼叫被測 helper 產生答案。

## 最新決策及仍未實作部分

[負責人已決定同單元已知合理同義詞不算錯](https://github.com/chiehco/vocab-app/issues/60#issuecomment-7250224287)，不是仍待選擇的政策。本輪沒有把舊的 exact-target scorer 當作最終產品驗收：測試中五個候選仍被拒絕，是現況缺口的 characterization，並非希望永久維持的要求。
有來源與審核依據的 acceptedAlternatives／三態結果、獨立訂正與獎勵行為，依該決策另做最小 PR，不在這個禁止語境修正中偷渡改評分或直接加 answerForms。

[入口整併定案](https://github.com/chiehco/vocab-app/issues/60#issuecomment-7250321841) 是認字與複習推動房屋；Direct 兩種教材練習都獨立計分，不能把 CHOICE- 視為認字。本輪不改小鎮進度。

## 實測

- 修正鏈原基底：定向 Vitest 2 檔、19/19 通過（13:20）；完整 typecheck exit 0，lint exit 0（8 則既有警告，新檔無警告）。
- 固定 main 7e0f351 的全部 27 個文字變更套入本機隔離驗證副本後，實際 import production model 重跑上述 19/19（13:23）；lint exit 0；npm run build exit 0（含 tsc）。198 個該範圍圖片變更未下載；既有副本也未含完整圖片／模板，PWA glob 及 chunk 警告保留。因此只是程式／資料組合及編譯驗證，不是完整可發布資產包。
- U02 封存 blob 仍為 `735973323fe6a65c3a0ddb9c85a9b2adc236720c`。沒有調整歷史 hash 或移除原防護。
- Python `python -m unittest discover -s scripts -p 'test_apply_lv3_*.py'` 首次因 Windows 暫存權限失敗。正常權限重跑截至 13:28 已有八個圖片相關案例錯誤，稽核仍執行中；該檢查不是通過。副本缺少測試所需 `public/wordbeast/s/W002812.webp`，不能把 sparse checkout 的錯誤宣稱為產品回歸，也不能跳過後改稱全套通過。最終結果另回填 Issue #60。
- 執行中 main 又更新為 `533dee0c8ea3424677ae54c2408eadceacabb439`（一個 LV4 U11–U16 圖卡發布 commit）。逐檔 compare 與本輪四個程式／測試改動路徑交集為零；上面的組合實測固定於 7e0f351，沒有冒稱已對新 main 完整驗收。
- 本輪未執行完整 Vitest、瀏覽器、PWA 更新、乾淨安裝或實體手機驗收。修改後 CI 必須查新 head，不能沿用 #63/#66 舊綠燈。

## 整合與下一批

本鏈保持 draft。依審核 P2-2，#64/#65 不可單獨合併，仍需負責人 squash 整理及正式複核；本輪沒有 merge、retarget、部署或改 main。
P2-1 的紀錄與測試已補，是否採納為正式發布審核依據仍由負責人決定。下一個實作批次依已定案政策處理五組同義詞三態結果，先查是否被接手，避免同一份題庫再產生平行修正。
