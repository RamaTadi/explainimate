A **data structure** is a way to organise data in memory, together with the operations it supports. An **algorithm** is a finite list of clear steps that turns an input into an output. The data structure is the shelf; the algorithm is the recipe that works on what is on the shelf.

Why care: "what is the difference between a data structure and an algorithm?" is often the very first DSA (data structures and algorithms) question, and the strong answer shows how the two depend on each other.

**Data structure: how the data sits.** A Python list keeps items in a row, in order, and lets you read the item at a position, add an item, or remove one. A **sorted** list is the same row with one extra promise: the items are in increasing order. A hash map, a tree and a stack are other data structures, each with its own arrangement and operations.

**Algorithm: what you do with it.** "Find 71" is a problem. One algorithm, **linear search**, checks the items one by one from the front:

```python
shelf = [42, 7, 19, 88, 3, 56, 25, 71]
# check 42, 7, 19, 88, 3, 56, 25, 71 -> found after 8 checks
```

Each step is precise, and it always finishes: that is what makes it an algorithm rather than a vague idea.

**They are chosen together.** Put the same items on a **sorted** shelf:

```python
shelf = [3, 7, 19, 25, 42, 56, 71, 88]
# look in the middle: 25 is too small, drop the left half
# middle of the rest: 56 is too small, drop again
# next: 71 -> found after 3 checks
```

This halving recipe is called **binary search**. It needs about log n checks instead of n, but it **only works because the shelf is sorted**. On the unsorted shelf, throwing away half would throw away the answer. So the structure's promise is what makes the faster algorithm possible. Keeping the list sorted has its own cost whenever items are added, and that trade-off is the heart of choosing a data structure.

**Rule of thumb.** Ask what operations your problem does most (look up, add, remove, find the smallest), then pick the structure that makes those cheap and the algorithm that exploits it.

> "A data structure is how data is organised in memory plus the operations it supports, like an array or hash map. An algorithm is a finite step-by-step procedure from input to output, like a search or a sort. They go together: a sorted array lets binary search run in O(log n)."
