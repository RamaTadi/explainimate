**Problem.** Items arrive one at a time, and nobody tells you how many there will be. Return one of them. Every item must have the same chance, and you may not store the whole stream (a **stream** is data that you read once, item by item).

| stream | expected output |
|---|---|
| `red, blue, green, gold` | any one of the four, each with chance 1/4 |

```python
import random

def pick_one(stream):
    kept = None
    for i, item in enumerate(stream, 1):
        if random.randrange(i) == 0:
            kept = item
    return kept

random.seed(0)   # fixes the random draws, so the run repeats
print(pick_one(["red", "blue", "green", "gold"]))   # green
```

**The idea.** Always hold exactly one item. When item number `i` arrives, let it replace the held one with chance **1/i**. `random.randrange(i)` returns a random whole number from 0 to i - 1, so it is 0 in one out of i cases.

**Why it is fair.** Follow green, item 3 of 4. It gets in with chance 1/3. Then gold must fail to replace it, which has chance 3/4. Together: 1/3 × 3/4 = 1/4. Gold itself gets in with chance 1/4. The same calculation gives 1/4 for red and blue.

**Trap: a fixed chance for every item.** "Replace with chance 1/2 each time" looks fair, but the last item would then win half of all runs. The chance has to shrink as more items arrive.

**Alternative.** If the data fits in memory, `random.choice(list(stream))` is simpler. Use the method above when the stream is huge or its length is unknown. It is called **reservoir sampling**, here with room for one item.

**Listed in public interview-prep sources:** data engineer, data scientist roles. Sources: [interviewquery.com](https://www.interviewquery.com/blog-data-engineer-python-questions), [aced.io](https://www.aced.io/blog/top-python-data-science-interview-questions).

> "I hold one item and replace it with the i-th item with chance 1/i. After n items each one has chance 1/n, in one pass and with one item in memory."
