A subset decides "in or out" for every item. A row of bits stores exactly that: give each item one bit, and let **1 mean in** and **0 mean out**. That row of bits, read as a number, is called a **bitmask**.

Why care: "generate all subsets using bits" is a common follow-up to the recursive version; masks also let you store a whole subset as one small number.

**Example.** Items `['a', 'b', 'c']` get bits 0, 1 and 2. Binary is written with bit 0 on the right, so the mask `101` (the number 5) has bits 0 and 2 set: the subset `['a', 'c']`.

```python
items = ['a', 'b', 'c']
n = len(items)
for mask in range(1 << n):             # 0 .. 2**n - 1
    subset = [items[i] for i in range(n) if mask & (1 << i)]
    print(mask, format(mask, '03b'), subset)
```

Output:

```
0 000 []
1 001 ['a']
2 010 ['b']
3 011 ['a', 'b']
4 100 ['c']
5 101 ['a', 'c']
6 110 ['b', 'c']
7 111 ['a', 'b', 'c']
```

**Why counting works.** Every pattern of n bits is a different whole number from 0 to 2^n - 1, and every such number is one pattern. So counting through them visits **every subset exactly once**. `1 << n` is 2^n, which is why there are **2^n subsets**.

**Reading one mask.** `1 << i` is a number with only bit i set. `mask & (1 << i)` is non-zero exactly when bit i of `mask` is 1, so item i is in. For mask 5: `5 & 1` is 1 (a is in), `5 & 2` is 0 (b is out), `5 & 4` is 4 (c is in).

**Compared with backtracking.** The result is the same 2^n subsets, in a different order. There is no recursion and no shared path to undo; each mask is decoded on its own in n steps, so the total is **O(n · 2^n)**. The limit is size: 2^n doubles with every extra item, so this is only practical for small n (around 20 items already gives about a million masks).

> "Map item i to bit i. Every integer from 0 to 2^n - 1 is one subset, and mask & (1 << i) tells whether item i is in. Counting the masks generates all 2^n subsets without recursion in O(n · 2^n)."
