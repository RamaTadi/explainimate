**Read/write pointers** are two indices that both move left to right through the same array. The **reader** `r` visits every item. The **writer** `w` marks the slot where the next item you keep will go. Kept items get copied forward, so they end up packed together at the front.

Why care: "remove duplicates from a sorted array in place" and "move all zeroes to the end" are common warm-ups, and this pattern solves both in O(n) time with no second array.

**Example: remove duplicates from a sorted array.** Return how many unique values there are, with them packed at the front.

```python
def dedupe(a):
    w = 1                          # a[0] is always kept
    for r in range(1, len(a)):
        if a[r] != a[w - 1]:       # a new value?
            a[w] = a[r]            # copy it to the write slot
            w += 1
    return w

a = [1, 1, 2, 2, 2, 3, 4, 4]
w = dedupe(a)
print(w, a[:w])                    # 4 [1, 2, 3, 4]
```

**Why it works.** `a[:w]`, the first `w` slots, is the part you have kept so far. The array is sorted, so a duplicate always equals the **last kept value** `a[w - 1]`. A new value is copied to `a[w]` and the writer moves on. A duplicate is skipped: only the reader moves. The writer never gets ahead of the reader, so a write never destroys an item that hasn't been read yet.

When the reader reaches the end, the unique values sit in `a[0]` to `a[w - 1]`. Whatever is after them is leftover and can be ignored.

**Cost.** The reader visits each item once: **O(n) time**. The only extra memory is `r` and `w`: **O(1) extra space**.

**Same pattern, other rule.** To move zeroes to the end, keep every value that isn't 0, then fill `a[w:]` with zeroes: `[0, 1, 0, 3, 12]` becomes `[1, 3, 12, 0, 0]`. Only the "keep it?" test changes.

> "A fast reader scans every item and a slow writer marks where the next kept item goes. Keep: copy a[r] to a[w] and advance w; skip: advance only r. The kept items end up compacted in a[:w], O(n) time and O(1) space."
