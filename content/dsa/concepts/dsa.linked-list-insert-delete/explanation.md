To insert or delete in a linked list, you **redraw `next` pointers**. No node moves, and nothing shifts along like in an array.

Why care: "insert a node", "delete a node" and "insert at head vs tail" are the first hands-on linked-list questions in interviews, and every later trick is built from these two moves.

**Insert after a node.** Say `prev` is the node holding 8 in `3 → 8 → 5`, and we want 6 after it.

```python
node = Node(6)
node.next = prev.next   # 6 points at 5
prev.next = node        # 8 points at 6
# list is now 3 → 8 → 6 → 5
```

**Delete the node after `prev`.** With `prev` on 3, skip over 8:

```python
prev.next = prev.next.next   # 3 now points at 6
# list is now 3 → 6 → 5
```

Nothing refers to the 8 node any more, so Python frees it automatically.

**Why the order matters.** Before the insert, `prev.next` is the only way to reach the rest of the list. If you wrote `prev.next = node` first, that arrow would be overwritten and 5 (and everything after it) would be lost. So: **connect the new node first, then redirect the old arrow.**

**What it costs.**
- The rewiring is one or two assignments: **O(1)**, however long the list.
- Getting to `prev` is the slow part. You must walk from the head, which is O(n).
- At the head there is no walk: `node.next = head; head = node` is O(1).
- At the tail you must walk to the last node first, O(n), unless you also keep a `tail` pointer.

**A classic puzzle.** "Delete a node when you are given only that node (not the one before it)." You cannot reach the previous node, so copy the next node's value into this one and delete the next node instead: `node.value = node.next.value; node.next = node.next.next`. It does not work on the last node.

> "Linked-list insert and delete are pointer rewiring: insert after `prev` with `node.next = prev.next` then `prev.next = node`; delete with `prev.next = prev.next.next`. The rewiring is O(1); finding `prev` is the O(n) walk."
