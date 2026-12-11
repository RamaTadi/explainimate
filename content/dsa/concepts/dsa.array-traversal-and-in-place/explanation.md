**Traversal** means visiting every item of an array once, in order, usually with an index that walks from the first slot to the last. Working **in place** means changing the array itself, using only a few extra variables instead of building a second array.

Why care: "what does in place mean?" and "reverse an array in place" are among the most common warm-up questions. Almost every array pattern you learn next is a traversal with extra rules.

**Traversal.** An index `i` steps through the slots, and the loop does something with each item:

```python
a = [1, 2, 3, 4, 5, 6]
total = 0
for i in range(len(a)):
    total += a[i]
print(total)      # 21
```

Each item is visited once, so the time is **O(n)**. The only extra memory is `total` and `i`, whatever the length: **O(1) extra space**.

**In place.** An **in-place** algorithm rewrites the input array directly and needs only O(1) extra space. The opposite builds a new array of size `n`, which costs O(n) extra space.

**Example: reverse in place.** Use two indices, `i` at the start and `j` at the end. Swap the items they point to, then move both one step inward. Stop when they meet.

```python
def reverse(a):
    i, j = 0, len(a) - 1
    while i < j:
        a[i], a[j] = a[j], a[i]   # swap the ends
        i += 1
        j -= 1

a = [1, 2, 3, 4, 5, 6]
reverse(a)
print(a)          # [6, 5, 4, 3, 2, 1]
```

The swaps are 1 with 6, then 2 with 5, then 3 with 4. After that `i` is past `j`, so the loop stops. Each swap puts two items in their final places, so it takes **n/2 swaps**. With an odd length, the middle item is already in place and is never touched.

**Cost.** Time is **O(n)**: every item is moved once. Extra space is **O(1)**: just `i`, `j` and the temporary value the swap uses. Building a reversed copy with `a[::-1]` is also O(n) time but needs O(n) extra space. A copy is still the right choice when the caller needs the original unchanged.

> "Traversal visits each item once with an index, O(n). In place means modifying the input with O(1) extra memory. To reverse in place I swap a[i] and a[j] from both ends and move inward while i < j: n/2 swaps, O(n) time, O(1) space."
