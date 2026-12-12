**Bitwise operators** work on the binary digits (**bits**) of whole numbers, one column at a time. In binary, each place is worth double the one to its right: 8, 4, 2, 1. So 6 is `0110` (4 + 2) and 5 is `0101` (4 + 1).

Why care: "find the number that appears once" and "is n a power of two?" are classic interview questions with one-line bit answers.

**The operators, column by column:**
- `a & b` (AND): 1 only where **both** bits are 1. `6 & 5` is `0100`, which is 4.
- `a | b` (OR): 1 where **either** bit is 1. `6 | 5` is `0111`, which is 7.
- `a ^ b` (XOR, exclusive or): 1 where the bits **differ**. `6 ^ 5` is `0011`, which is 3.
- `a << k` shifts every bit left k places; `a >> k` shifts right. Left doubles per place, right halves. `6 << 1` is 12, `6 >> 1` is 3.

A **mask** has 1s only where you care: `n & (1 << i)` is non-zero exactly when bit i of n is set.

**Trick 1: XOR cancels pairs.** `x ^ x` is 0 and `x ^ 0` is x,, in any order. XOR every number together: each pair cancels, leaving the one without a partner:

```python
def single_number(nums):
    x = 0
    for n in nums:
        x ^= n
    return x

print(single_number([4, 1, 2, 1, 2]))  # 4
```

That is O(n) time and O(1) extra space.

**Trick 2: `n & (n - 1)` clears the lowest 1 bit.** Subtracting 1 turns the lowest 1 into 0 and the 0s below it into 1, so AND-ing with the original wipes that tail: 12 is `1100`, 11 is `1011`, and `12 & 11` is `1000`.

- A **power of two** has exactly one 1 bit, so `n > 0 and n & (n - 1) == 0` tests for it.
- To **count 1 bits**, repeat `n &= n - 1` until n is 0 and count the rounds. 12 takes 2 rounds.

> "Bitwise operators act on each binary digit. XOR gives 0 for equal bits, so XOR-ing everything cancels pairs and leaves the single number. `n & (n - 1)` drops the lowest set bit: zero means a power of two, and repeating it counts the bits."
