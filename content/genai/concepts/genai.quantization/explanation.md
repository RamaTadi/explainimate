**Quantization** stores a model's weights with fewer bits, for example 8 or 4 bits per weight instead of 16, so the model takes much less memory, at the cost of small rounding errors.

Why care: "What is quantization and what is its trade-off?" is a standard interview question.

**The memory win.** A 7-billion-parameter model stored in 16-bit numbers needs about 14 GB. In 8-bit it needs about 7 GB; in 4-bit, about 3.5 GB.

**How it works: snap to a grid.** A 4-bit integer can take only 16 values. Here we use the whole numbers −7 to 7.

1. Find the largest weight size in a group of weights and set **scale = largest ÷ 7**.
2. Store each weight as **round(weight ÷ scale)**, a small integer.
3. To use a weight, multiply back: integer × scale.

```python
w = [0.12, -0.53, 0.91, -0.07, 0.30]
scale = max(abs(x) for x in w) / 7               # 0.13
q = [round(x / scale) for x in w]                # [1, -4, 7, -1, 2]
print([round(v * scale, 2) for v in q])          # [0.13, -0.52, 0.91, -0.13, 0.26]
```

Each restored weight is close to the original but not equal: that gap is the **rounding error**. Fewer bits means fewer levels, a coarser grid and bigger errors.

**The outlier problem.** Add one large weight, 8.0, to the same group. The scale jumps to about 1.14, and 0.12, −0.53, −0.07 and 0.30 all round to **0**: their information is gone. Real models have such outliers. The fix is to quantize in **small groups**, such as 64 or 128 weights, each with its own scale, so an outlier only hurts its own group.

**Why it can also be faster.** Generating each token means reading all the weights from memory, and that reading takes most of the time. Half the bytes means roughly half the reading, so smaller weights often speed up generation as well.

**The trade-off.** 8-bit is usually almost indistinguishable from 16-bit. 4-bit usually costs a small amount of quality and is very popular. Going lower degrades faster. Always check quality on your own task.

> Quantization stores weights in fewer bits by rounding each to the nearest level of a grid, with a scale per small group. Memory drops 2–4× and memory-bound decoding gets faster; the price is rounding error, small at 8 bits, noticeable but usually acceptable at 4.
