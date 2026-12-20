# FlowLens · Engineering Knowledge Assistant

**Henry Liu** · Browser-based retrieval and local AI for engineering case comparison.

[Interactive demo](https://henryliu0614.github.io/flowlens-demo/) · [Try the knowledge base](https://henryliu0614.github.io/flowlens-demo/#lab) · [實驗筆記](experiments/研究筆記.md)

![Liquid cooling pipe](docs/pipe.webp)

## 同樣是壓降過高，上次的解法還適用嗎？

FlowLens 以 AI 伺服器液冷管路為例，示範如何把工程師會追問的條件整理成可檢查的規則。7 份自編筆記和 5 個虛構案例供教學使用，未經工程專家驗證，請勿用於實際設計。

1. 將流量從 5 改成 10 L/min，觀察系統為何從 C1 改選 C4。若不知道流量，系統會先要求補充。
2. 在「換你來問」輸入問題，展開檢索到的原文。可勾選多語言 E5 向量檢索。
3. 選擇是否載入本機 Qwen2.5 0.5B，比較文件問答、提示詞及條件檢查。首次下載數百 MB，CPU 可能需數分鐘。模型可能誤讀數字或引文，請核對原文。

## How it works

The interactive demo runs in the browser. Start with a flow rate of 5 L/min, switch to 10, then mark the flow as unknown. The case filter runs without an LLM. The optional generator uses WebLLM on WebGPU or Transformers.js on CPU. Model assets load from external hosts. No API key is required.

~~~mermaid
flowchart TD
  Q[Question] --> R[Lexical retrieval and optional E5 vectors]
  Q --> K[Extract conditions and check missing values]
  K --> C[Compare synthetic cases]
  R --> D[Show source passages]
  D --> P[Assemble prompt]
  C -->|Mode C| P
  P --> L[Optional local Qwen generation]
  L --> V[Check citation IDs and display source]
~~~

The lightweight ontology maps situations to required fields and cases to attributes. It uses explicit rules and limited Chinese patterns. Matching a record does not establish causality. Checking citation IDs does not verify what a model claims.

## Experiment · 72 saved generations

Two models × twelve prompts × three modes. The archived Python experiment uses lexical retrieval. Browser semantic search is a separate feature. See [raw outputs](experiments/results/) and [the test set](experiments/data/questions.json).

| Model | A · Documents | B · Follow-up prompt | C · Prompt + rules |
|---|---:|---:|---:|
| Qwen2.5 0.5B | 1/5 | 0/5 | 5/5 |
| Qwen2.5 1.5B | 3/5 | 2/5 | 5/5 |

These counts measure whether the expected case ID was the only case ID mentioned. Rules supply the ID in mode C. In all five cases, the 0.5B model returned just the ID. This small development set cannot establish engineering accuracy.

上表只檢查編號。C 組由程式提供符合條件的案例，因此仍需分開評估回答是否完整、有依據、適用。

## Run locally · 本機執行

From the repository root, serve the static site and open http://127.0.0.1:8000/ in a browser.

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
~~~

Run the Python tests without downloading a model. Build the standalone report from saved results.

~~~sh
cd experiments
python3 -m unittest -v
python3 report.py
~~~

Optional rerun with Ollama running locally. This uses a different model from the archived experiments. For the original GGUF backends, see the model IDs and checksums in the research notes, install llama-cpp-python==0.3.38 and set FLOW_GGUF to a local model file before running engine.py.

~~~sh
ollama pull qwen2.5:3b
python3 engine.py
python3 report.py
~~~

The public site serves the docs directory. The standalone report stays in experiments. No model weights are distributed.

## References and credits

- [DOE Fundamentals Handbook · Head Loss](https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook)
- [Stanford · Ontology Development 101](https://protege.stanford.edu/publications/ontology_development/ontology101-noy-mcguinness.html)
- [WebLLM 0.2.89](docs/webllm-license.txt) and [Transformers.js 3.8.1](docs/transformers-license.txt)
- [Multilingual E5](https://huggingface.co/Xenova/multilingual-e5-small) and [Qwen2.5](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct)

Developed with AI coding assistance.
