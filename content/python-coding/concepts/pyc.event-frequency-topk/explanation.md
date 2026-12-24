**Problem.** Given a list of event names and a number K, return the K most frequent events with their counts, most frequent first. Equal counts are listed alphabetically.

Input, with K = 3: `["login", "view", "click", "view", "buy", "click", "view"]`

| event | count |
|---|---|
| view | 3 |
| click | 2 |
| buy | 1 |

`login` also has 1, but buy comes first in the alphabet.

```python
def top_k_events(events, k):
    counts = {}
    for e in events:
        counts[e] = counts.get(e, 0) + 1
    pairs = list(counts.items())
    pairs.sort(key=lambda p: (-p[1], p[0]))
    return pairs[:k]

events = ["login", "view", "click", "view", "buy", "click", "view"]
print(top_k_events(events, 3))
# [('view', 3), ('click', 2), ('buy', 1)]
```

**The idea.** Three moves: count, rank, cut.

1. **Count.** A dictionary maps each event to its count. `counts.get(e, 0)` means "the count so far, or 0 if this event is new".
2. **Rank.** `items()` gives (event, count) pairs. The sort key is (−count, name). Sorting goes from small to large, so the minus sign puts the biggest count first. The name decides ties.
3. **Cut.** `pairs[:k]` keeps the first K pairs. If there are fewer than K, you simply get them all.

For n events and u different names, counting is O(n) and sorting is O(u log u).

**Trap: ties.** `Counter(events).most_common(3)` is the short way, but it leaves equal counts in the order they were first seen. Here it returns `('login', 1)` in third place instead of buy. Ask the interviewer how ties should be handled before you choose.

**Listed in public interview-prep sources:** data engineer, data scientist roles. Sources: [dev.to](https://dev.to/datadriven/top-12-python-interview-problems-for-data-engineers-with-answers-54mh), [dev.to](https://dev.to/datadriven/the-6-python-data-engineering-interview-questions-you-will-actually-be-asked-in-2026-504j).

> "I count events in a dictionary, sort the pairs by count descending and then by name, and slice the first K. If ties do not matter, Counter.most_common does it in one line."
