**Locality of reference** is the habit programs have of using a small, predictable part of memory at a time. CPU caches are built to exploit it.

Why care: two loops that compute the same sum can differ greatly in speed just because of the order they visit memory. "Why is iterating a 2D array row by row faster?" is a classic interview question.

Two kinds of locality:

- **Temporal**: what you used recently, you will probably use again soon, such as a loop counter or a running total.
- **Spatial**: what sits next to what you just used, you will probably use soon, such as the next element of an array.

The cache is a small, fast memory on the CPU chip holding copies of data from RAM (main memory). On a miss, the cache loads a whole **cache line**: a small block of neighbouring bytes. So after one miss, the next few neighbours are **hits** for free. That is spatial locality paying off.

Now a 2D array. Memory is one long line of addresses, so the rows are stored **one after another**: row 0, then row 1, and so on. This is row-major order, used by C and NumPy.

```python
# row by row: follows memory order      # column by column: jumps a row each step
for r in range(N):                      for c in range(N):
    for c in range(N):                      for r in range(N):
        total += a[r][c]                        total += a[r][c]
```

Row by row walks memory in order. Each cache line is loaded once and fully used: one miss, then hits.

Column by column jumps a whole row ahead every step, so each access lands on a different line. In a big array, the cache fills up and throws old lines out before the loop comes back for their neighbours. Almost **every access misses** and waits for slow RAM.

The rule: walk data in the order it is stored, and keep the data you are working on small enough to stay in the cache. (Python's own lists store references to objects scattered in memory, so the effect shows most clearly with NumPy arrays, C or Java.)

> Locality: programs reuse recent data (temporal) and nearby data (spatial). Caches load whole lines of neighbours, so row-by-row traversal of a row-major 2D array uses each line fully, while column-by-column jumps between lines and misses almost every time.
