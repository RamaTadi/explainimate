Fine-tuning can make a model **worse**, not better. The task score goes up in training, then the model disappoints in real use. Three pitfalls cause most of it.

Why care: "Why can fine-tuning make a model worse?" tests whether you have actually run fine-tuning or only read about it.

**1. Overfitting a small dataset.** Fine-tuning sets are small, and the model is huge, so it can memorise them. Watch two numbers per **epoch** (one full pass over the training data):
- **training loss**, the error on the examples it trains on, keeps falling;
- **validation loss**, the error on held-out examples it never trains on, falls and then rises.

```text
epoch            1     2     3     4     5     6
training loss   1.4   1.0   0.7   0.45  0.3   0.2
validation loss 1.5   1.25  1.2   1.3   1.45  1.6
```

(Illustrative numbers.) After epoch 3 the model is memorising examples word for word, not learning the task. Fix: stop at the lowest validation loss, use fewer epochs or a smaller learning rate, and add more varied data.

**2. Forgetting old skills.** The same weights hold everything the model knows. Training only on the new task moves them to suit that task, and old abilities such as general writing or reasoning can drop sharply. This is **catastrophic forgetting**, covered in the next concept.

**3. Copying flaws and inventing facts.** The model imitates its data: sloppy answers, one repeated phrase or a fixed length all become habits. And fine-tuning is a weak way to teach new facts. The model learns the *style* of an answer that contains a fact more easily than the fact itself, so it can start stating confident, wrong details.

**The guard: measure before you ship.** Score both the base model (with a good prompt) and the fine-tuned model on two held-out test sets:
- a **task** set: examples of the new job;
- a **general skills** set: things the model could already do.

Ship only if the task score rises and the general score has not collapsed. Sometimes the prompted base model is already good enough.

> Fine-tuning can overfit a small dataset (training loss falls while validation loss rises), forget old skills as shared weights shift, and copy flaws or invent facts. Guard against it with held-out task and general-skill tests compared against the prompted base model.
