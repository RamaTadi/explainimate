**Reservoir sampling** picks k items at random from a **stream**: data that arrives one item at a time, whose total length you don't know and can't store. Every item must end up in the sample with the same chance.

Why care: "pick a random line from a huge log file in one pass" is a classic interview question, and storing everything first is not allowed.

```python
import random

def reservoir(stream, k):
    sample = []
    for i, item in enumerate(stream, start=1):   # i = items seen so far
        if i <= k:
            sample.append(item)                  # first k: keep them all
        else:
            j = random.randrange(i)              # random int 0 .. i-1
            if j < k:                            # happens with chance k/i
                sample[j] = item                 # replace a random slot

    return sample

print(reservoir("ABCDE", 2))   # e.g. ['C', 'E'] (random)
```

**The rule.** The first k items fill the **reservoir**, the k slots of the sample. After that, the i-th item is kept with chance **k/i**. If it is kept, it replaces one slot chosen at random.

So with k = 2, item 3 is kept with chance 2/3, item 4 with 2/4, item 5 with 2/5. Later items get smaller chances, which exactly balances the fact that earlier items have to survive more rounds.

**Why it is fair.** Follow item C, the 3rd item, in a stream of 5:
- It enters with chance 2/3.
- Item 4 would evict C only if it is kept (2/4) and lands on C's slot (1/2): chance 1/4. So C survives with 3/4.
- Item 5 evicts it with chance 2/5 × 1/2 = 1/5, so C survives with 4/5.

Total: 2/3 × 3/4 × 4/5 = **2/5**, which is k/n. The fractions cancel the same way for every item, including the first two, so each one ends up in the sample with chance k/n, whatever n turns out to be.

**Cost.** One pass, O(n) time, O(k) memory, and you never need n in advance. For k = 1 the rule reads: replace the kept item with the i-th item with chance 1/i.

> "Keep the first k items. For the i-th item, draw j in 0..i-1; if j < k, replace slot j. Each item enters with chance k/i and survives later items in a way that telescopes, so every item ends with chance k/n. One pass, O(k) memory."
