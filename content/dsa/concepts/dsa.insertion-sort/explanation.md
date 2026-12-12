**Insertion sort** sorts the way you sort a hand of cards. You keep the cards on the left in order, pick up the next card, and slide it left until it sits in its place.

Why care: "when is insertion sort a good choice?" is a common interview question. The answer, nearly sorted data, comes straight from how it works.

```python
def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]                  # the card we pick up
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]         # shift a bigger value right
            j -= 1
        a[j + 1] = key              # drop the card into the gap

a = [5, 2, 4, 6, 1, 3]
insertion_sort(a)
print(a)    # [1, 2, 3, 4, 5, 6]
```

**How one step works.** Everything left of `i` is the **sorted part**. A single item counts as sorted, so the loop starts at `i = 1`. The value at `i` is the **key**. Walking left, every sorted value bigger than the key **shifts** one slot right. That opens a gap. When a value is not bigger, or the front is reached, the key drops into the gap.

With the key 1, all four sorted values (2, 4, 5, 6) are bigger, so all four shift and 1 lands at the front. With the key 6, the first comparison with 5 already stops it: no shifts at all.

**Cost.** Each key does as much work as there are bigger values before it. On reversed input every key travels to the front: 1 + 2 + ... + (n - 1) shifts, so the worst case is **O(n²)**. On sorted input every key stops after one comparison: n - 1 comparisons, **O(n)**.

**Nearly sorted data** sits in between: if every item is only a few places from its spot, each key moves only a few slots. The total is close to O(n). That is why library sorts use insertion sort for short or almost-sorted stretches.

It works in place with O(1) extra space. It never moves a key past an equal value, so it is **stable**: equal values keep their original order.

> "Insertion sort grows a sorted prefix: take the next key, shift bigger values right, drop it into the gap. O(n²) worst case, but O(n) on sorted input and fast on nearly sorted or small data. In place and stable."
