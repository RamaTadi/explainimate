**Problem.** Three positive whole numbers form a **Pythagorean triplet** when a² + b² = c². They are the side lengths of a triangle with a right angle. Does the list contain one?

| input | expected | why |
|---|---|---|
| `[8, 11, 4, 10, 6]` | `True` | 36 + 64 = 100 |
| `[8, 11, 4, 10]` | `False` | no three fit |

```python
def has_triplet(nums):
    sq = sorted(x * x for x in nums)
    for c in range(len(sq) - 1, 1, -1):
        lo, hi = 0, c - 1
        while lo < hi:
            total = sq[lo] + sq[hi]
            if total == sq[c]:
                return True
            if total < sq[c]:
                lo += 1
            else:
                hi -= 1
    return False

print(has_triplet([8, 11, 4, 10, 6]))   # True
print(has_triplet([8, 11, 4, 10]))      # False
```

**The idea.** Square every number and sort. Now the question is: do two squares add up to a third one? c² must be the largest of the three, so try each square as c², starting with the biggest, and look for the other two among the smaller ones.

Use two positions: `lo` at the smallest square and `hi` at the largest one below c². If their sum is too small, only a bigger square can help, so move `lo` right. If it is too big, move `hi` left. When they meet, this c² has no pair.

**Trap: three nested loops.** Trying every group of three works, but takes O(n³) steps for n numbers. Here each c² needs one walk over the rest, so the total is **O(n²)**.

**Alternative.** Put all squares in a set, and check for every pair whether a² + b² is in it. That is O(n²) time too, but needs O(n) memory for the set.

> "I square and sort the numbers, then fix the largest square as c² and move two pointers towards each other to find two squares that add up to it. That is O(n²) time instead of O(n³) for three loops."
