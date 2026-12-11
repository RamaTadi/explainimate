To **merge two sorted linked lists**, keep comparing their front nodes and splice the **smaller** one onto the end of a result list. No new nodes are made: you only rewire `next` pointers.

Why care: "merge two sorted lists" is a top fresher question, and the same step is the heart of merge sort and of merging many lists.

**The code.**

```python
def merge(a, b):
    dummy = tail = Node(0)       # fake start node
    while a and b:
        if a.value <= b.value:
            tail.next = a        # splice a's front node
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next         # tail is the last merged node
    tail.next = a or b           # attach whatever is left
    return dummy.next

# a: 1 → 4 → 6    b: 2 → 3 → 7
# result: 1 → 2 → 3 → 4 → 6 → 7
```

**Why it works.** Both lists are sorted, so each list's front node is the smallest value left in it. The smaller of the two fronts is therefore the smallest value left anywhere, and it goes next. Repeat, and the result comes out sorted.

**The moving parts.**
- `a` and `b` point at the front of what is left of each list.
- `tail` points at the last node of the result, so a splice is one assignment: `tail.next = ...`.
- A **dummy node** is a fake first node. Because the result starts with it, the first splice is the same as every other splice. At the end, the real head is `dummy.next`.

**When one list runs out.** The other list's remaining nodes are already sorted and all larger than what is placed. So one assignment, `tail.next = a or b`, attaches them all. No loop is needed.

**Cost.** Every node is spliced once: **O(n + m) time** for lists of length n and m. Nodes are reused, not copied, so **O(1) extra space**.

Using `<=` instead of `<` keeps equal values in their original order: the one from `a` goes first.

> "Compare the two front nodes, splice the smaller onto a tail pointer, and step that list forward. When one runs out, attach the other in one move. A dummy start avoids a head special case. O(n + m) time, O(1) extra space."
