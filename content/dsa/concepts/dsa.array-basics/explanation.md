An **array** stores its items **side by side** in one unbroken block of memory, and every slot is the same size. Because of that, the computer can jump straight to any position: reading `a[i]` takes one step, **O(1)**, however long the array is.

Why care: "why is array access O(1)?" is one of the first DSA questions, and the answer explains much of what arrays are good and bad at.

**Memory is a row of numbered slots.** Each location in memory has a number, its **address**. An array grabs a **contiguous** block, meaning one unbroken run of addresses, and remembers where it starts: its **base** address.

```python
a = [5, 12, 7, 30, 18, 2]
# illustrative addresses: base = 200, each slot 8 bytes wide
# a[0] at 200, a[1] at 208, a[2] at 216, a[3] at 224 ...
```

**Indexing is arithmetic.** To read `a[3]`, the computer does not walk past `a[0]`, `a[1]` and `a[2]`. It computes the address directly:

```text
address of a[i] = base + i × slot size
address of a[3] = 200 + 3 × 8 = 224   -> read 30
```

One multiplication and one addition, whether `i` is 3 or 999,999. That is **constant time**, O(1).

**Why indices start at 0.** The index is the **distance from the start**, counted in slots. The first item is zero slots away, at `base + 0`.

**What is not O(1).** The formula works for **positions**, not values. To answer "where is 30?", you must check items one by one, which is O(n) unless the array is sorted. Keep the two apart: `a[3]` is O(1), `30 in a` is O(n).

**The price of contiguity.** Every item must sit right next to the previous one. Adding or removing an item in the middle means shifting its neighbours, and a full array cannot simply grow in place. Those costs come next.

Python's `list` is built on an array, so `a[i]` is O(1) there too.

> "An array stores items in one contiguous block of same-size slots, so the address of a[i] is base + i × size: one calculation, whatever the length. That makes indexing O(1), and it's why indices start at 0. Searching by value is still O(n)."
