No sort that works only by comparing items can beat **O(n log n)** in the worst case. This holds for every possible algorithm, not just the known ones.

Why care: "why is O(n log n) the limit for sorting?" is a classic follow-up after merge sort.

**Comparison sort.** A **comparison sort** learns about its input only by asking yes/no questions such as "is a < b?". Bubble, insertion, merge and quick sort all work this way.

**The decision tree.** Draw every question the algorithm could ask as a tree. Each inner node is a comparison, its two branches are "yes" and "no", and each **leaf** is a final order. One input follows one path from the top to a leaf; its length is the number of comparisons.

For three items a, b, c there are 3 × 2 × 1 = 6 possible orders, written **n!** ("n factorial"). Every order needs its own leaf. If two different inputs reached the same leaf, they would be rearranged the same way, so one would come out wrong.

**Counting leaves.** Each comparison at most doubles the outcomes the sort can tell apart. After d comparisons there are at most 2^d leaves. With 2 comparisons that is only 4, fewer than 6 orders. So some input of three items needs at least **3 comparisons**.

**For n items:** the tree needs n! leaves, so its depth d must satisfy 2^d ≥ n!, which means d ≥ log₂(n!). And log₂(n!) grows like n log₂ n. Half of the numbers multiplied in n! are at least n/2, so log₂(n!) ≥ (n/2) · log₂(n/2).

| n | orders n! | comparisons needed |
|---|---|---|
| 3 | 6 | at least 3 |
| 10 | 3,628,800 | at least 22 |
| 100 | about 9.3 × 10¹⁵⁷ | at least 525 |

**Consequences.** Merge sort is O(n log n) in the worst case, so it is already optimal. Counting sort and radix sort can be faster only because they are not comparison sorts: they use the values themselves, for example as array positions.

> "A comparison sort is a decision tree of yes/no comparisons with one leaf per possible order. There are n! orders, and a tree of depth d has at most 2^d leaves, so the worst case needs at least log₂(n!) ≈ n log n comparisons."
