**Interval scheduling** (also called activity selection) asks: given meetings as `(start, end)` pairs and one room, how many meetings can you hold without any two overlapping? The greedy answer: **always take the meeting that finishes earliest**.

Why care: "maximum non-overlapping meetings" and its twin "minimum intervals to remove so the rest don't overlap" are common interview questions, and the sort key is the whole trick.

**Example.**

```python
meetings = [(5, 7), (0, 6), (8, 9), (1, 4), (5, 9), (3, 5)]

meetings.sort(key=lambda m: m[1])     # earliest end first
chosen = []
last_end = float('-inf')
for start, end in meetings:
    if start >= last_end:             # starts after the last pick ends
        chosen.append((start, end))
        last_end = end

print(chosen)    # [(1, 4), (5, 7), (8, 9)]
```

**How it runs.** After sorting by end, the order is `(1,4), (3,5), (0,6), (5,7), (8,9), (5,9)`. Take `(1,4)`; the room is now busy until 4. `(3,5)` and `(0,6)` start before 4, so skip them. `(5,7)` starts at 5, after 4: take it, busy until 7. `(8,9)` fits too; `(5,9)` does not. **Three meetings**, the most possible here. A meeting that starts exactly when the last one ends counts as no overlap (`>=`).

**Why earliest end?** Every meeting you take blocks the room until its end. The one that ends first blocks the least, so it leaves the most room for everything after. Swapping it in for the first meeting of any best schedule never causes a clash, so taking it is always safe. The next lessons prove this properly.

**Why not other rules?** "Earliest start" takes `(0, 6)` first, which blocks `(1,4)`, `(3,5)` and `(5,7)`: only 2 meetings. "Shortest first" also has counterexamples. Only the end time measures how much of the future a meeting uses up.

**Cost.** Sorting is O(n log n) and the scan is O(n), so **O(n log n)** overall.

**Related questions.** The minimum number to remove is n minus the count you can keep. "Can one person attend all meetings?" is yes exactly when this scan keeps every meeting.

> "Sort meetings by end time and take each one that starts at or after the last chosen end. Finishing earliest leaves the most room for the rest, so this greedy is optimal. O(n log n) for the sort plus one pass."
