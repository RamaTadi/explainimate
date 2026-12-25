An array keeps its items **side by side with no gaps**. So to insert an item in the middle you must first **shift** every later item one slot to the right, and to delete one you must shift every later item one slot to the left. At the **end** of the array there is nothing to shift.

Why care: "why is deleting from the middle of an array O(n)?" and "insert at the start versus the end?" are classic fresher questions, and the answer decides when a list is the wrong tool.

**Example.** Each operation below shows how many items had to move:

```python
a = [3, 8, 5, 1, 6]
a.append(9)      # [3, 8, 5, 1, 6, 9]     0 moves
a.insert(0, 4)   # [4, 3, 8, 5, 1, 6, 9]  6 moves
del a[1]         # [4, 8, 5, 1, 6, 9]     5 moves
a.pop()          # [4, 8, 5, 1, 6]        0 moves
```

**Insert: make room.** To put 4 at index 0, every item must slide one slot right to open a gap. The shifting starts from the **back**: 9 moves first, then 6, and so on. Starting from the front would overwrite the next item before it moved. Then 4 drops into the empty slot.

**Delete: close the gap.** Removing the item at index 1 leaves a hole. Every item after it slides one slot left, so the block stays unbroken.

**Counting the cost.** With `n` items, inserting or deleting at index `i` moves the `n − i` items after it:

- at the **end**: 0 moves, **O(1)**
- in the **middle**: about n/2 moves, **O(n)**
- at the **front**: all n items move, **O(n)**, the worst case

Reading `a[i]` stays O(1) throughout. Only changing the layout costs moves.

**In Python.** A list is built on an array, so `append(x)` and `pop()` are O(1), while `insert(0, x)`, `pop(0)` and `del a[i]` near the front are O(n). If a program keeps adding and removing at the front, a structure built for that, such as `collections.deque` (a double-ended queue), avoids the shifting.

> "An array has no gaps, so inserting or deleting at index i shifts the n − i items after it: O(n) at the front or middle. At the end nothing shifts, so append and pop are O(1). That's why list.insert(0, x) and pop(0) are O(n) in Python."
