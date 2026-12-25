**LoRA (low-rank adaptation)** fine-tunes a model by freezing each big weight matrix and learning only a small correction to it, built from two thin matrices. It is the most common parameter-efficient fine-tuning method.

Why care: "What is LoRA and why is it cheap?" and "What does rank mean?" are standard fine-tuning questions.

**The setup.** Inside a large language model, a layer turns its input `x` into an output with a weight matrix: `W·x`. A typical `W` is 4096 × 4096, about 16.8 million numbers. Full fine-tuning would learn a change `ΔW` (delta W) of the same size.

**The trick.** The change one task needs is usually simple: it can be described by far fewer numbers. LoRA writes it as a product of two thin matrices, `ΔW = B·A`. `B` is 4096 × r and `A` is r × 4096, where **r**, the **rank**, is small, such as 8. The layer now computes `W·x + B·A·x`, with `W` frozen and only `A` and `B` trained.

With r = 8 that is 2 × 4096 × 8 = 65,536 trainable numbers per matrix, about 0.4% of the 16.8 million.

```python
import numpy as np
B = np.array([[1], [0], [2], [-1]])        # 4 x 1
A = np.array([[0.1, 0.2, 0.3, 0.1]])       # 1 x 4
print(B @ A)   # a full 4 x 4 change from just 8 numbers
# [[ 0.1  0.2  0.3  0.1]
#  [ 0.   0.   0.   0. ]
#  [ 0.2  0.4  0.6  0.2]
#  [-0.1 -0.2 -0.3 -0.1]]
```

**What rank means.** Every row of that product is a multiple of the single row `A`, so the change can only push in one direction: rank 1. With rank r, the change can use r independent directions. Higher r means more capacity and more trainable numbers.

**Two details that make it practical.**
- `B` starts as all zeros, so `B·A` starts at zero and training begins from exactly the pretrained model.
- After training, `W + B·A` can be **merged** into one matrix, so answering is no slower. Or keep `A` and `B` separate: a few megabytes per task, swapped on one shared base model.

> LoRA freezes each weight matrix W and learns its update as B·A, two thin matrices of small rank r. That trains a tiny fraction of the weights, starts from the original model because B begins at zero, and can be merged into W so inference costs nothing extra.
