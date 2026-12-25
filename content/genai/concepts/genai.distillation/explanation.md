**Knowledge distillation** trains a small **student** model to copy a large **teacher** model, so you get most of the big model's quality at a fraction of the cost.

Why care: "What is distillation and why do it?" comes up whenever model size, speed or cost is discussed. Many small, fast models are trained this way.

**The problem.** A big model answers well but is slow and expensive to run. A small model trained on raw text alone is weaker: it has fewer weights to learn with.

**Hard labels vs soft labels.** In pretraining, the text gives one right next token. After "The cat sat on the", the text says `mat`, and every other word counts as equally wrong. That is a **hard label**.

The teacher gives more. It outputs a probability for every candidate:

```python
teacher = {"mat": 0.60, "sofa": 0.20, "floor": 0.15, "car": 0.05}
```

These **soft labels** say that `sofa` and `floor` are nearly right and `car` is not. That is knowledge about how words relate, and the student gets it for free with every example.

**How the student learns.** The student sees the same input and makes its own guess. The loss measures how far its probabilities are from the teacher's, and training nudges the student's weights to close the gap:

```python
import math
student = {"mat": 0.55, "sofa": 0.22, "floor": 0.16, "car": 0.07}
gap = sum(p * math.log(p / student[w]) for w, p in teacher.items())
print(round(gap, 3))   # 0.007: almost matching (illustrative numbers)
```

This gap measure is called KL divergence (Kullback–Leibler): zero means identical probabilities. A **temperature** above 1 is often applied to both models while training to flatten the probabilities, so the small ones carry more signal.

**A simpler form for LLMs.** Often you can only see a teacher's text, not its probabilities. Then the teacher writes answers to many prompts, and the student is fine-tuned on those answers. It is the same idea with hard labels.

**The trade-off.** The student is smaller, faster and cheaper to serve, but it rarely matches the teacher on the hardest tasks.

> Distillation trains a small student model to match a large teacher's output probabilities, its soft labels, instead of only the one correct token. Soft labels carry extra knowledge, so the student gets close to the teacher's quality while being far cheaper to run.
