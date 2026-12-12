**Huffman coding** compresses text by giving each letter a bit code: **common letters get short codes, rare letters long ones**. A greedy rule and a min-heap build the codes.

Why care: it is the classic provably optimal greedy algorithm.

**Example.** A 30-letter message has A 10 times, B 9, C 6, D 3, E 2 (illustrative counts). A fixed 3 bits per letter costs 90 bits.

```python
import heapq
from itertools import count

freq = {'A': 10, 'B': 9, 'C': 6, 'D': 3, 'E': 2}

order = count()                          # tie-breaker for equal counts
heap = [(f, next(order), ch) for ch, f in freq.items()]
heapq.heapify(heap)                      # min-heap: smallest count on top
while len(heap) > 1:
    f1, _, left = heapq.heappop(heap)    # the two smallest counts
    f2, _, right = heapq.heappop(heap)
    heapq.heappush(heap, (f1 + f2, next(order), (left, right)))

def codes(node, prefix=''):
    if isinstance(node, str):            # a leaf is one letter
        return {node: prefix}
    left, right = node
    return {**codes(left, prefix + '0'), **codes(right, prefix + '1')}

print(codes(heap[0][2]))
# {'E': '000', 'D': '001', 'C': '01', 'B': '10', 'A': '11'}
```

**How the tree grows.** Each round pops the **two smallest counts** and pushes back one subtree holding their sum. E (2) + D (3) = 5; 5 + C (6) = 11; B (9) + A (10) = 19; 11 + 19 = 30, the root.

**Reading the codes.** Walk from the root: left adds a `0`, right adds a `1`. A letter's code is the path to its leaf. The total is 10·2 + 9·2 + 6·2 + 3·3 + 2·3 = **65 bits**, against 90.

**Prefix-free.** Letters sit only at leaves, so no code is the start of another. A decoder walks from the root bit by bit and knows where each letter ends.

**Why greedy is right.** The two rarest letters should be deepest, since long codes cost least on rare letters. Merging them first puts them at the bottom, and the argument repeats on the smaller problem. No prefix-free code uses fewer bits.

**Cost.** With k distinct letters there are k - 1 merges, each O(log k) on the heap: **O(k log k)**.

> "Huffman coding puts letter counts in a min-heap and repeatedly merges the two smallest into one subtree. Left is 0, right is 1, so rare letters get long codes and common letters short ones. The codes are prefix-free and optimal; O(k log k)."
