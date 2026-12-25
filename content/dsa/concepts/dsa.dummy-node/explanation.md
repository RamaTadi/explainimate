A **dummy node** (also called a **sentinel**) is a fake node you put in front of the real head. It holds no real data. Its only job is to make sure every real node has a node before it.

Why care: "Why use a dummy node?" is a common follow-up, and the trick removes the most common linked-list bug, forgetting the head case.

**The problem.** To delete a node you change the node *before* it: `prev.next = prev.next.next`. The first node has no node before it. So without help, deleting it needs a separate branch that moves `head` instead:

```python
if head.value == x:
    head = head.next             # special case for the first node
else:
    prev.next = prev.next.next   # every other node
```

Two code paths mean twice the places for bugs, such as several matching nodes in a row at the front.

**The fix.** Create a dummy whose `next` is the head. Now the first real node has a `prev` too, so one rule handles every position. Removing every node with value `x`:

```python
def remove_all(head, x):
    dummy = Node(0)
    dummy.next = head
    prev = dummy
    while prev.next:
        if prev.next.value == x:
            prev.next = prev.next.next   # skip it; prev stays
        else:
            prev = prev.next             # keep it; move on
    return dummy.next

# 2 → 5 → 2 → 8, x = 2   gives   5 → 8
```

**How it works.**
- `prev` starts on the dummy, so the first real node is checked like any other.
- After deleting, `prev` stays put, because the new `prev.next` still needs checking.
- The real head may have been deleted, so return **`dummy.next`**, not the old `head`.

**Cost.** One extra node: O(1) extra space. The walk is still O(n).

**Where else it helps.** Merging two sorted lists, and removing the nth node from the end, both start from a dummy so the first result node needs no special handling.

> "A dummy node sits before the real head, so every node, including the first, has a predecessor. Inserts and deletes at the front then follow the same `prev.next` rule as everywhere else, and you return `dummy.next` as the new head."
