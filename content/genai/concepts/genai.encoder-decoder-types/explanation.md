Transformers are built from the same blocks, but they are wired in **three ways**. The difference is what each token is allowed to see and whether the model writes new text.

Why care: "BERT vs GPT?" and "When would you use an encoder-decoder like T5?" are standard interview questions.

**1. Encoder-only (BERT-style).** There is no causal mask, so every token sees every other token, both before and after it. The output is one rich vector per input token, not new text. It is trained by hiding some words and predicting them: "The [blank] sat on the mat" → "cat". Use it to **understand** text: classify a review as positive or negative, tag names in a sentence, or turn text into embeddings for search.

**2. Decoder-only (GPT-style).** A causal mask lets each token see only itself and earlier tokens. The model predicts the next token, appends it and repeats, so it **generates** text. Almost every chat LLM (large language model) today is decoder-only. One reason: any task can be phrased as continuing a text.

```text
Translate to English: le chat noir →  the black cat
```

**3. Encoder-decoder (T5-style, and the original transformer).** Two stacks. The **encoder** reads the whole input with no mask. The **decoder** writes the output one token at a time with a causal mask. In every decoder block, an extra step called **cross-attention** lets each output token look at the encoder's vectors for the input. It fits tasks that map one text to another, such as translation and summarisation, where you want the source read completely before writing.

**How to choose.**

| type | each token sees | produces | typical use |
|---|---|---|---|
| encoder-only | all tokens | a vector per token | classify, search |
| decoder-only | earlier tokens | next token | chat, generation |
| encoder-decoder | source: all; output: earlier + source | output text | translate, summarise |

> All three use transformer blocks. Encoder-only sees the whole input in both directions and is used for understanding tasks and embeddings. Decoder-only uses a causal mask and generates text, which is why chat LLMs use it. Encoder-decoder reads the input with an encoder and writes with a decoder that uses cross-attention.
