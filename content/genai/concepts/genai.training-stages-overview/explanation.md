A chat assistant is not trained in one go. It is built in **three stages**, and each stage changes how it answers the same question.

Why care: "How is a ChatGPT-style model trained end to end?" is a standard interview opener, and the stages explain why a model knows facts but still needs to be taught to answer politely.

**Stage 1: pretraining.** The model reads a huge amount of raw text (web pages, books, code) and learns one task: predict the next token, a word or piece of a word. This stage uses almost all the data and computing power, and it is where the model's knowledge comes from. The result is a **base model**. It only continues text:

```text
You:        How do I boil an egg?
Base model: How do I fry an egg? How long do eggs keep?
```

It treats your question as the start of a web page full of questions.

**Stage 2: instruction tuning.** Also called supervised fine-tuning (SFT). The model keeps the same next-token training, but now on thousands of example pairs: an instruction and a good answer written by people. It learns that input is a request to answer.

```text
Tuned model: Boil the egg for 9 minutes.
```

**Stage 3: preference alignment.** People see two answers to one prompt and pick the better one. Training then pushes the model toward the kind of answer people prefer: clearer, more helpful, honest and safe. The two common methods are RLHF (reinforcement learning from human feedback) and DPO (direct preference optimisation).

```text
Aligned model: Lower the egg into boiling water. Cook 6 minutes
for a soft yolk or 9 for firm, then cool it in cold water.
```

(The answers are illustrative.)

**The rule of thumb:** pretraining gives the knowledge; the two later stages are small and shape the behaviour. That is why fine-tuning a model on a few examples changes its style easily but does not reliably teach it new facts.

> A chat model is pretrained on huge amounts of text to predict the next token, giving a base model that only continues text. Instruction tuning on example pairs teaches it to answer, and preference alignment such as RLHF or DPO steers it toward answers people prefer.
