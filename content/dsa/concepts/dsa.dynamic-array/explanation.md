A **dynamic array** is an array that can grow. It stores items in an ordinary fixed-size block of memory, but keeps spare room at the end, and moves to a bigger block when that room runs out.

Python's `list` and Java's `ArrayList` work this way. It explains why `append` is almost always fast.

```python
nums = []            # a dynamic array, starts with little or no room
for x in range(9):
    nums.append(x)   # most appends write one slot; a few trigger a resize
print(nums)          # [0, 1, 2, 3, 4, 5, 6, 7, 8]
```

**Size and capacity.** The array tracks two numbers. **Size** is how many items it holds. **Capacity** is how many slots its block has. While size is below capacity, `append` writes the item into the next free slot and adds one to size. That is one step: O(1).

**What happens when it is full.** A block of memory cannot be stretched in place, because the memory right after it may belong to something else. So when size equals capacity, an append does four things:

1. Ask for a new block, classically **twice** the capacity.
2. Copy every existing item into the new block, in order.
3. Release the old block.
4. Write the new item.

That one append copies all n items, so it costs O(n). But doubling makes resizes rare: after growing from 4 to 8 slots, the next four appends are cheap again; after 8 to 16, the next eight are cheap. The bigger the array, the longer the stretch of cheap appends. Averaged over many appends, each one still costs O(1). The lesson on amortized analysis proves this.

**What stays the same.** The items always sit side by side in one block, so reading `nums[i]` is still a single jump: O(1).

Real libraries may grow by a factor other than 2, but the idea is identical: grow by a multiple, never by a fixed few slots. Growing by a fixed amount, say 10 slots each time, would make appends O(n) on average.

> "A dynamic array wraps a fixed block with spare capacity. Appending writes the next free slot in O(1). When it is full it allocates a block about twice as big, copies everything over in O(n), and frees the old one. Doubling keeps resizes rare, so append is O(1) amortized."
