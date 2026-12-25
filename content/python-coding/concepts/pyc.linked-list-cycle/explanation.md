**Problem.** In a **linked list**, each **node** holds a value and a `next` arrow to the following node. The last node's `next` is `None`. If some arrow points back to an earlier node, the list has a **cycle** and a normal walk never ends. Return `True` or `False`.

| list | expected |
|---|---|
| 4 → 7 → 2 → 7 → 5 → back to 2 | `True` |
| 4 → 7 → 7 → 5 → `None` | `False` |

```python
class Node:
    def __init__(self, value):
        self.value, self.next = value, None

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

def build(values, back_to=None):
    nodes = [Node(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if back_to is not None:
        nodes[-1].next = nodes[back_to]
    return nodes[0]

print(has_cycle(build([4, 7, 2, 7, 5], back_to=2)))   # True
print(has_cycle(build([4, 7, 7, 5])))                 # False
```

**The idea.** Send two pointers from the start. `slow` moves one node at a time, `fast` moves two. If the list ends, `fast` gets there and the answer is `False`. If there is a cycle, both end up going round it. Each turn `fast` comes one node closer to `slow` from behind, so it must land on the same node.

The simpler answer is a set of nodes already visited: a repeat means a cycle. It is also O(n) time, but it stores up to n nodes. The two pointers need only O(1) extra memory. Offer the set first, then improve it.

**Trap: comparing values.** In the second list, after one move `slow` and `fast` stand on two different nodes that both hold 7. `slow.value == fast.value` would wrongly report a cycle. Use `is`, which asks "is it the **same node**?".

> "I move one pointer one step and another two steps. If the fast one reaches the end there is no cycle. If they ever stand on the same node, there is one. O(n) time and O(1) extra memory."
