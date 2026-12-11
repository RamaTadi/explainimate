A **singly linked list** is a chain of small boxes called **nodes**. Each node holds one value and a pointer to the next node.

Why care: linked lists are the first structure built from pointers instead of a block of memory, and "what is a linked list?" opens many fresher interviews.

**The smallest example.**

```python
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None      # pointer to the next node (None = no next node)

a, b, c = Node(3), Node(8), Node(5)
a.next = b
b.next = c
head = a                      # the list is just a reference to the first node

cur = head
while cur is not None:
    print(cur.value)          # 3, then 8, then 5
    cur = cur.next
```

**The parts.**
- A **node** is an object with two fields: `value` (the data) and `next`.
- A **pointer** (in Python, a reference) is a way to reach another object. `a.next = b` means "from `a` you can get to `b`".
- The last node's `next` is `None`, which marks the end.
- **`head`** is a variable that refers to the first node. Lose it and you lose the whole list.

**How it differs from an array.** An array keeps its items side by side in one block of memory, so item `i` is found with one calculation. Linked-list nodes can live anywhere in memory. Only the `next` pointers put them in order, so there is no way to jump to item `i`.

**Walking the list.** To visit every item, start with `cur = head`. Use `cur.value`, then move with `cur = cur.next`. When `cur` becomes `None`, you have passed the last node and the loop stops.

**What this costs.**
- Reaching the k-th node takes k hops: O(n) in the worst case.
- Adding a node at the front is O(1): point the new node at the old head, then move `head` to the new node. Nothing else moves.

> "A singly linked list is a chain of nodes, each holding a value and a `next` pointer, with the last pointing to `None`. You keep only the head and walk node by node, so access by position is O(n), but adding at the front is O(1)."
