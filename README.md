# FlowLens · Engineering Knowledge Assistant

**Henry Liu**　／　AI 伺服器液冷管路知識問答

[互動導覽](https://henryliu0614.github.io/flowlens-demo/) · [直接提問](https://henryliu0614.github.io/flowlens-demo/chat.html) · [12 題原始紀錄](https://henryliu0614.github.io/flowlens-demo/records.html) · [32 題判斷比較](https://henryliu0614.github.io/flowlens-demo/round.html)

![Liquid cooling pipe](docs/pipe.webp)

## 換了泵浦後壓降變大，是彎管造成的嗎？

工程師想知道下一步該量什麼。FlowLens 從 7 份自編筆記與 5 筆模擬案例找出相關資料，先說明能判斷到哪裡，再讓使用者核對原文。這是個人概念驗證，未經工程專家驗證，請勿據此變更設計。

1. 在問答頁選「換泵浦後壓降變大」。查看泵浦工作點、量測區間及分段量測的筆記，了解為什麼目前還不能判定原因。
2. 選「已定位在彎管段」。假設內徑 8 mm、使用水、有 4 個彎管，系統會追問還缺的流量。
3. 依序試 5 和 10 L/min，觀察兩份模擬紀錄建議的排查起點有何不同。展開「查看依據」核對原文。

## 回答從哪裡來？

- **檢索**　以中文字詞片段搜尋，對泵浦、冷卻液等常見問題加入相關檢索詞。文件重點來自預先整理的摘要或案例原文。
- **條件比對**　把管段、管徑、流量、液體和案例之間的關係整理為欄位與規則。這是簡化的 Ontology。遇到缺漏或矛盾時，程式可以先追問。
- **生成**　啟用 AI 時，網站把問題與整理後的查詢送到作者的 MacBook Air。主機檢索資料後，交給本機模型整理，訪客不用下載模型。現行即時問答未使用千問。請勿輸入機密資料。
- **核對**　程式檢查引用編號及部分數值。引用相符仍可能有推論錯誤，需要對照原文。主機離線時仍可查閱文件。

## 怎麼評估？

第一輪 12 題比較四種流程，其中只有 5 題評估案例編號。第二輪固定 32 道模擬題，評估流程的第一個判斷，包含 24 題不該直接選案的情境。兩輪評分標準不同，無法用來推估真實場域的準確率。新版問答與固定實驗分開維護。

| 流程 | 作法 |
|---|---|
| A | 以檢索文件回答 |
| B | 加入核對條件的提示 |
| C | 再提供程式計算的比對結果 |
| D | 先篩選適用資料，再檢查生成內容，必要時直接追問 |

## 本機執行

使用 Node.js 22，啟動 Ollama 並備妥 [主機程式](docs/mac-host.mjs) 指定的模型。在專案根目錄執行下列指令，再開啟 [本機問答頁](http://127.0.0.1:8787/chat.html)。

~~~sh
node docs/mac-host.mjs --check
~~~

第二輪實驗在專案根目錄執行下列指令。結果會存為本機的 `FlowLens-32-v1.json`。若已有含第一輪資料的本機實驗頁，程式會先備份再加入第二輪資料。若透過公開代理分享，這些模擬題的結果也會隨實驗頁公開。

~~~sh
node docs/round32.mjs
~~~

## Earlier experiments and credits

The [research notes](experiments/研究筆記.md), [saved generations](experiments/results/) and [Python test set](experiments/data/questions.json) document the earlier prototype. Those model runs are separate from the current live demo. Run the archived tests from the experiments directory.

~~~sh
cd experiments
python3 -m unittest -v
python3 report.py
~~~

- [DOE Fundamentals Handbook · Head Loss](https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook)
- [Stanford · Ontology Development 101](https://protege.stanford.edu/publications/ontology_development/ontology101-noy-mcguinness.html)
- Earlier prototype · [WebLLM 0.2.89](docs/webllm-license.txt) and [Transformers.js 3.8.1](docs/transformers-license.txt)
- Earlier prototype · [Multilingual E5](https://huggingface.co/Xenova/multilingual-e5-small) and [Qwen2.5](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct)

Developed with AI coding assistance.

