**Fast and slow pointers** walk the same linked list at two speeds: `slow` moves one node per step, `fast` moves two. The difference in speed answers questions about position without counting.

Why care: "find the middle of a list" and "detect a cycle" are classic fresher questions, and both are solved by this one idea.

**Finding the middle.**

```python
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next          # one step
        fast = fast.next.next     # two steps
    return slow

# 1 → 2 → 3 → 4 → 5   returns the node 3
```

Fast covers twice the distance of slow. So when fast runs out of list, slow has covered half of it and stands on the middle. With an even number of nodes, slow stops on the second of the two middle nodes.

**Detecting a cycle.** A **cycle** means some node's `next` points back to an earlier node, so the list never ends. A normal walk would loop forever.

```python
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:          # same node object
            return True
    return False                  # fast reached the end
```

**Why they must meet.** Without a cycle, fast reaches `None` and the loop ends. With a cycle, both pointers end up going round the loop. Each step, fast gains exactly **one** node on slow, so the gap between them shrinks by one: 3, 2, 1, 0. It can never jump over slow, so they land on the same node.

**Cost.** Each pointer moves at most about 2n times: **O(n) time**. Only two pointers: **O(1) extra space**. A set of visited nodes also finds a cycle, but it needs O(n) memory.

**Follow-up: where does the cycle start?** After they meet, move one pointer back to the head. Step both one node at a time. They meet again at the first node of the cycle.

> "Move slow one step and fast two. When fast hits the end, slow is at the middle. If there is a cycle, fast gains one node per step on slow, so they must meet. O(n) time, O(1) space, unlike a visited set."
