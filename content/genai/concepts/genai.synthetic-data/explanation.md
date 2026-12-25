**Synthetic data** is training data written by a model instead of by people. It is now a standard way to get large amounts of instruction-tuning examples, but it carries a specific danger: **model collapse**.

Why care: "Why train on model-generated data?" and "What is model collapse?" are common senior questions.

**Why use it.** Good human-written examples are slow and expensive, and scarce for rare skills or specialist domains. A model can write thousands of examples in minutes, in any format you ask for.

**The recipe: generate, filter, train.**
1. **Generate.** A strong model, the **teacher**, gets seed instructions such as "write multiplication questions with answers" and produces many examples.
2. **Filter.** Models make mistakes, so run checks and keep only what passes (illustrative):

```text
Q: 17 × 3?          A: 51   checked: correct   → keep
Q: 23 × 4?          A: 82   checked: wrong     → drop
Q: 17 × 3?          A: 51   duplicate          → drop
Q: a prime > 10?    A: 13   judge: good        → keep
```

   Verify what can be checked (recompute the arithmetic, run the code against tests), remove duplicates, and let a judge model score the rest. Filtering is what makes synthetic data useful.
3. **Train.** A **student** model, often smaller, is fine-tuned on the kept examples. Teaching a small model from a big model's outputs is a form of distillation.

**The trap: model collapse.** Suppose each new model is trained only on the unfiltered output of the previous one. A model slightly under-produces rare cases and over-produces common ones, and the next model learns from that thinner data. The losses compound. In a toy model where each generation slightly favours what is already common:

```text
kind of example:   most common ...          very rare
generation 0:      0.30 0.25 0.18 0.12 0.09 0.06
generation 3:      0.56 0.30 0.10 0.03 0.01 0.00
```

Rare cases vanish, variety shrinks, and errors pile up. That is model collapse.

**How to avoid it.**
- Keep mixing in **real human data**; never train only on model output.
- Verify and filter every batch.
- Measure **diversity** of the data, not only its accuracy.
- Always evaluate on real held-out data that no model wrote.

> Synthetic data is model-written training data: a strong model generates examples, checks keep only correct and unique ones, and a student is trained on them. Training repeatedly on unfiltered model output causes model collapse, where rare cases disappear; mixing in real data and filtering prevent it.
