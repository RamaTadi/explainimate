Prefix sums answer "sum of `a[l..r]`" in O(1), but only while the array **never changes**. Once values are updated between queries, you need a **tree-shaped range structure** instead.

Why care: "what if the array is updated between queries?" is the standard follow-up after you answer a range-sum question with prefix sums.

**Why prefix sums break.** Each prefix entry `P[i]` is the sum of everything before index i. Change one item, say `a[1]` goes from 5 to 8, and every entry after it is now 3 too small. Rewriting them costs O(n) per update.

**The plain array has the opposite problem.** Updating `a[i]` is O(1), but a range sum must loop over the range: O(n) per query.

| approach | update one item | range sum |
|---|---|---|
| plain array | O(1) | O(n) |
| prefix sums | O(n) | O(1) |
| tree of block sums | O(log n) | O(log n) |

With updates and queries mixed, both of the first two rows pay O(n) for one of the operations, which adds up to O(n · q) for q operations.

**The idea: store sums of blocks.** Keep the sum of every pair of neighbours, every block of four, and so on, up to the whole array. Stacked up, these blocks form a tree: the items are the leaves and each parent holds the sum of its two children.
- **Update:** only the blocks that contain the changed item need fixing, one per level of the tree. A tree over n items has about log n levels, so that is O(log n).
- **Query:** a range is covered by a few whole blocks. For `a[0..5]` in an 8-item array, the block `[0..3]` plus the block `[4..5]` is enough. That is also O(log n).

Here log n means "how many times you can halve n": about 20 for a million items, so both operations stay fast.

Two standard structures use this idea: the **segment tree** and the **Fenwick tree** (also called a binary indexed tree). Each has its own lesson. If the array never changes, plain prefix sums stay the simpler choice.

> "Prefix sums give O(1) range sums but O(n) updates. When updates and queries are mixed, I use a segment tree or Fenwick tree, which store block sums so both take O(log n)."
