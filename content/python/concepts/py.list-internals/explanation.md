In CPython (3.12), a `list` is a small header object, `PyListObject`, plus a separate heap block of **pointers**. The header stores `ob_size` (the length), `allocated` (the capacity) and `ob_item`, the address of the pointer array. Every slot is an 8-byte `PyObject*` (64-bit build) that refers to an object living elsewhere — which is why a list can mix types, and why `sys.getsizeof` reports only `56 + 8 × allocated` bytes, never the elements.

**Indexing** is arithmetic: `xs[i]` reads `ob_item[i]`, O(1). `len(xs)` reads `ob_size`, O(1). `x in xs` scans, O(n).

**Appending** writes into a spare slot. When none is left, `list_resize` grows the block to `(n + (n >> 3) + 6) & ~3` slots — the capacities `0, 4, 8, 16, 24, 32, 40, 52, 64, 76, …` you can watch with `sys.getsizeof`. Because growth is proportional (~12.5% plus a constant), the total copying over n appends stays O(n): `append` is **amortized O(1)** (an individual append can still be O(n)). The list shrinks when its length drops below half its capacity.

**The front is expensive.** There is no free space before `ob_item[0]`, so `insert(0, x)` and `pop(0)` move all n pointers: O(n). For a FIFO queue use `collections.deque` (a doubly-linked list of 64-slot blocks: O(1) at both ends, O(n) in the middle).

**References, not values.** `[[0] * 3] * 3` copies one *pointer* three times, so all three rows are the same list:

```python
grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)   # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]
grid = [[0] * 3 for _ in range(3)]   # three distinct rows
```

**Sorting.** `list.sort()` (and `sorted()`) is **Timsort**: it finds natural runs, extends short ones with binary insertion sort, and merges them with galloping. Since 3.11 the order of merges follows Munro & Wild's **powersort** policy. It is **stable** — equal keys keep their order — O(n) on sorted input and O(n log n) worst case.

> Interview sentence: *"A Python list is a dynamic array of pointers to objects: O(1) indexing, amortized O(1) append because CPython over-allocates about 12.5%, but O(n) insert or pop at the front — that's what deque is for. It holds references, so `[[0]*3]*3` aliases one row, and `sort` is a stable Timsort."*
