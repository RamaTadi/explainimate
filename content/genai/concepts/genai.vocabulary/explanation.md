A tokenizer's **vocabulary** is the fixed list of every token it knows, each paired with an id number. It is built once, when the tokenizer is trained, and never grows afterwards.

Why care: interviewers ask "what happens to a word the tokenizer has never seen?" and "how big is a vocabulary, and why?" Both answers come from this one table.

**The old problem: out-of-vocabulary words.** Early tokenizers stored whole words. Any word missing from the list, such as a name, a typo or a new product, became one shared **unknown token**, often written `[UNK]`. Every unknown word looked identical to the model, so its meaning was lost.

**How modern tokenizers avoid it.** Subword tokenizers, such as BPE, split a new word into pieces they already know. And computers store all text as **bytes**, numbers from 0 to 255. Modern vocabularies include all 256 single bytes. So when no larger piece fits, the text falls back to bytes:

```text
"I love zorblax 🦙"   (illustrative split)
I | love | zor | bl | ax | 240 | 159 | 166 | 153
                           └── the emoji's 4 bytes ──┘
```

Nothing is out of vocabulary any more. The worst case for unusual text is that it costs **more tokens**, never that it becomes unknown.

**How big should it be?** This is a trade-off:

- A **larger vocabulary** stores more whole words and chunks, so the same text needs fewer tokens. More text fits in the model's input, and generation takes fewer steps.
- But each token needs its own row of learned numbers in the model, and at every step the model scores every token in the vocabulary. A larger vocabulary makes the model bigger and each step heavier.

Real tokenizers choose a middle ground: tens of thousands up to a few hundred thousand tokens. Larger sizes help when a model must handle many languages and code.

> "The vocabulary is the tokenizer's fixed list of tokens with ids. Because it includes every byte, an unseen word splits into subwords or bytes instead of an unknown token. A bigger vocabulary gives shorter sequences but a bigger model."
