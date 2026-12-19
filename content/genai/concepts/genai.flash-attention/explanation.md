**FlashAttention** computes exactly the same attention as the standard method, but much faster and with far less memory. It changes **where** the work happens, not what is computed.

Why care: "Why is FlashAttention faster if it computes the same result?" is a common senior question.

**The bottleneck: moving data.** A GPU has two kinds of memory. **SRAM** is small and very fast, on the chip itself. **HBM** (high-bandwidth memory) is the GPU's large main memory, and much slower to reach. For attention, the arithmetic is cheap; the time goes into moving numbers between the two.

**Standard attention makes many slow trips.** It computes the full n × n grid of scores, writes it to main memory, reads it back to apply the softmax, writes the weights, and reads them again to blend the values.

**FlashAttention works in tiles.** It splits the queries, keys and values into blocks small enough to fit in fast memory. It computes one tile's scores, uses them at once and discards them. The full grid is **never stored**.

**The trick: running sums.** Softmax divides by the total of the whole row, which a single tile cannot see. So for each row FlashAttention keeps two running sums as tiles arrive: the total of e^score, and the weighted sum of values. After the last tile it divides once.

```python
import math
scores = [1.0, 3.0, 0.5, 2.0]   # one query vs 4 keys (illustrative)
values = [10, 20, 30, 40]
e = [math.exp(s) for s in scores]
print(round(sum(w * v for w, v in zip(e, values)) / sum(e), 2))  # 24.31

num = den = 0.0
for start in (0, 2):             # two tiles of 2 keys
    for s, v in zip(scores[start:start + 2], values[start:start + 2]):
        num += math.exp(s) * v
        den += math.exp(s)
print(round(num / den, 2))       # 24.31, the same
```

**What changes and what doesn't.** The answer is exact, not an approximation. The number of multiplications is still n². But memory now grows **linearly** with length, and slow memory is touched far less, so attention runs much faster. This helps make long context practical.

> FlashAttention is exact attention computed in tiles that fit in fast on-chip memory. Running sums finish each row's softmax without storing the n × n grid, so it avoids slow trips to main memory: same result and n² compute, but faster and with linear memory.
