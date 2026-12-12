In real code you almost never write a sort yourself. You call the **built-in sort** and tell it what to compare.

Why care: "how do you sort by two keys?" is a common warm-up, and "what algorithm does the library sort use?" often follows.

```python
students = [("Mia", 85), ("Leo", 92), ("Ava", 85), ("Zoe", 92), ("Sam", 78)]

# score high to low, then name A to Z
students.sort(key=lambda s: (-s[1], s[0]))
print(students)
# [('Leo', 92), ('Zoe', 92), ('Ava', 85), ('Mia', 85), ('Sam', 78)]
```

**Key function.** A **key function** turns each record into the value the sort should compare. Here Mia becomes `(-85, 'Mia')`. The sort then orders the keys, not the records.

**Two keys with a tuple.** Python compares tuples item by item from the left. The first items decide, and only on a tie does the second item decide. Leo and Zoe both have `-92`, so `'Leo' < 'Zoe'` puts Leo first. The minus sign turns "high score first" into normal ascending order.

**Comparator.** The other style is a **comparator**: a function `cmp(a, b)` that returns a negative number if `a` should come first, zero for a tie, and a positive number if `b` should come first. Java's `Comparator` works this way. Python accepts one through `functools.cmp_to_key`:

```python
from functools import cmp_to_key

def cmp(a, b):
    if a[1] != b[1]:
        return b[1] - a[1]       # higher score first
    if a[0] < b[0]:
        return -1                # then name A to Z
    return 1 if a[0] > b[0] else 0

students.sort(key=cmp_to_key(cmp))   # same order as above
```

Key functions are simpler and faster in Python, so prefer them.

**What runs underneath.** Python's sort is **Timsort**, a mix of merge sort and insertion sort. It finds stretches that are already sorted, called **runs**, sorts short stretches with insertion sort, and merges runs like merge sort. It is stable, O(n log n) in the worst case, and close to O(n) on input that is already sorted.

**Stability helps too.** Because the sort is stable, you can sort in passes: first by name, then by score with `reverse=True`. Players with equal scores keep their name order, giving the same result.

> "Use the built-in sort with a key: key=lambda s: (-s.score, s.name) sorts by score descending, then name, because tuples compare left to right. A comparator returns negative, zero or positive. Python uses Timsort: stable, O(n log n)."
