To **reverse a linked list**, walk it once and flip each node's `next` arrow to point backwards. Three pointers make this safe: `prev`, `curr` and `nxt`.

Why care: "reverse a linked list" is one of the most asked fresher questions, and the same moves reappear in palindrome checks and in reversing part of a list.

**The code.**

```python
def reverse(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next     # 1. remember the rest of the list
        curr.next = prev    # 2. flip this node's arrow
        prev = curr         # 3. step prev forward
        curr = nxt          # 4. step curr forward
    return prev             # the new head

# 1 → 2 → 3 → 4   becomes   4 → 3 → 2 → 1
```

**What each pointer does.**
- `curr` is the node being flipped right now.
- `prev` is the node behind it: the front of the part that is already reversed. It starts as `None`, because the old head becomes the new tail and must point to `None`.
- `nxt` is a bookmark for the part not yet reversed.

**Why the order matters.** Before the flip, `curr.next` is the only way to reach the rest of the list. Flip first and the rest is lost. So line 1 saves it in `nxt`, line 2 flips, and lines 3 and 4 step forward. Swap lines 3 and 4 and `prev` would jump ahead to the wrong node.

**When it stops.** Each loop flips one arrow. After the last node is flipped, `curr` becomes `None`. Now `prev` sits on the old last node, which is the **new head**, so return `prev`, not `head`.

**Cost.** Every node is visited once: **O(n) time**. Only three pointers are used, so **O(1) extra space**, and no new nodes are made.

**Recursive version.** You can also reverse the rest of the list first, then hook the current node onto its end. It is shorter to write, but each unfinished call waits in memory until the deeper calls return, so it uses O(n) space.

> "Walk the list with `prev`, `curr` and `nxt`: save `nxt`, flip `curr.next` to `prev`, then step forward. When `curr` is `None`, `prev` is the new head. O(n) time, O(1) space; recursion works too but costs O(n) stack."
