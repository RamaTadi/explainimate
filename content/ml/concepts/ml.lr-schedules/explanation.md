A **learning-rate schedule** changes the learning rate while training runs, instead of keeping it fixed. **Warmup** is a short ramp up at the very start.

Why care: "Why change the learning rate during training?" is a common question, and almost every modern network is trained with a schedule, often warmup followed by cosine decay.

**Why one fixed rate is a compromise.** Mini-batch gradients are noisy: each batch points in a slightly different direction. With a large learning rate, the early steps make fast progress. Later, near the minimum, those same large noisy steps keep overshooting, so the loss **stalls and bounces** at a level set by the step size. A small rate would settle lower, but would crawl at the start.

**Decay: big steps early, small steps late.**

- **Step decay**: keep the rate, then cut it, for example by 10× at epoch 50 and again at epoch 75. The loss drops sharply right after each cut.
- **Cosine decay**: slide the rate smoothly from its peak to near zero along half a cosine curve. No cut points to choose.

```python
import math
def cosine_lr(step, total, peak=1e-3):
    return peak * 0.5 * (1 + math.cos(math.pi * step / total))
print(cosine_lr(0, 100), cosine_lr(50, 100), cosine_lr(100, 100))
# 0.001  0.0005  0.0
```

**Warmup: start gently.** At the first step the weights are random, so gradients are large and erratic. With Adam, the running averages it divides by are built from only a few steps, so its step sizes are unreliable too. A full-size step then can throw the weights somewhere bad and the loss spikes. Warmup raises the rate linearly from near zero to its peak over the first few hundred or thousand steps, until training is stable. It matters most for large batches and for transformers.

**A common recipe**: linear warmup, then cosine decay to near zero. The peak rate is still the most important number to tune; the schedule only shapes it over time.

> A schedule uses large steps early for fast progress and small steps late so noisy updates settle into the minimum instead of bouncing. Step and cosine decay are common. Warmup ramps the rate up at the start because early gradients and optimizer statistics are unreliable.
