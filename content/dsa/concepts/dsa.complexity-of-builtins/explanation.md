Every built-in structure has a fixed cost per operation. Knowing them lets you read your own code's complexity and spot the slow line.

Why care: "what does `list.insert(0, x)` cost?" and "`in` on a list vs a set?" are standard warm-up questions, and a hidden O(n) inside a loop turns an O(n) solution into O(n²).

| Operation | list | set / dict | heap (`heapq`) |
|---|---|---|---|
| read one item | `a[i]` O(1) | `d[k]` O(1) | smallest `h[0]` O(1) |
| add | `append` O(1)* | `add` / `d[k] = v` O(1) | `heappush` O(log n) |
| add or remove at the front | O(n) | — | — |
| remove last / smallest | `pop()` O(1) | — | `heappop` O(log n) |
| remove a given value | `remove(x)` O(n) | O(1) | O(n) |
| `x in ...` | O(n) | O(1) | O(n) |

\* amortized: usually one step, with an occasional resize. Set and dict costs are averages; in rare cases with many collisions they degrade to O(n).

**Why each cost is what it is.**
- A **list** is a dynamic array: items sit side by side. Reaching index i is one step, and the end is free space. Inserting or deleting at the front shifts every item, O(n). There is no index by value, so `x in a` checks items one by one.
- A **set** or **dict** is a hash table: the key's hash points to the one bucket where it can be, so add, remove and `in` touch about one bucket.
- A **heap** keeps only a partial order. The smallest item is always at index 0; push and pop repair the order along one root-to-leaf path, O(log n). It does not help you find any other value.

**A quick example of the trap.**

```python
seen = []                 # list: each `in` is O(n)
for x in data:            # n times
    if x not in seen:     # O(n) inside the loop -> O(n²) total
        seen.append(x)
```

Making `seen` a set turns each check into O(1), and the whole loop into O(n). For front operations, `collections.deque` (a double-ended queue) gives O(1) at both ends.

> "List: O(1) at the end and by index, O(n) at the front and for `in`. Set and dict: O(1) average add, remove and lookup. Heap: O(log n) push and pop, O(1) peek at the minimum."
