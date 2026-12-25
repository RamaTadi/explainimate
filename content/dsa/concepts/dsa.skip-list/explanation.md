A **skip list** is a sorted linked list with extra **express lanes** on top. The lanes let a search skip over many nodes at once, so finding a value takes O(log n) steps on average instead of O(n).

Why care: "what is a skip list, and what does it replace?" comes up when interviews move past arrays and trees. It gives balanced-tree speed with simple linked-list code.

**The problem.** In a sorted linked list you cannot jump to the middle, so binary search does not work. Finding 38 means walking 3, 7, 12, 19, … one node at a time: O(n).

**Express lanes.** Add a second lane that links only about every other node, and a third that links about every other node of the second. Every node keeps one `next` pointer per lane it is on.

```python
class Node:
    def __init__(self, value, levels):
        self.value = value
        self.next = [None] * levels    # one next pointer per lane

def search(head, target):
    node = head
    for lvl in reversed(range(len(head.next))):    # top lane first
        while node.next[lvl] and node.next[lvl].value < target:
            node = node.next[lvl]                  # move right
        # next is missing or too big: drop down one lane
    node = node.next[0]
    return node is not None and node.value == target
```

**Search.** Start at the top lane. Move right while the next value is smaller than the target. When the next node would **overshoot**, drop down one lane and continue from the same node. For 38: move to 19 on the top lane; 44 is too big, drop. Move to 31 on the middle lane; 44 again, drop. On the bottom lane the next node is 38: found.

Each lane has about half the nodes of the lane below, so there are about log₂ n lanes. On each lane the search makes only a couple of moves before dropping. That gives **O(log n)** on average, just like binary search halving a range.

**Insert.** Search for the spot, then splice the new node into the bottom list like any linked-list insert. Then **flip a coin**: heads, also link it into the lane above, and flip again; tails, stop. On average half the nodes reach lane 2, a quarter reach lane 3, and so on. That randomness keeps the lanes balanced without any rebalancing. Delete unlinks the node from every lane it is on.

**Cost.** Search, insert and delete are O(log n) expected. The lanes add about n extra pointers, so space stays O(n). The worst case is O(n), but only with extremely unlucky coin flips.

> "A skip list is a sorted linked list with random express lanes, each linking about half the nodes below. Search moves right until the next node overshoots, then drops a lane, giving O(log n) expected search, insert and delete. It is a simpler alternative to balanced trees."
