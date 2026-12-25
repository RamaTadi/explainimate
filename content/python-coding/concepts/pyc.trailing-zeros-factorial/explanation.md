**Problem.** The **factorial** of n, written n!, is 1 × 2 × 3 × … × n. How many zeros does it end with? Factorials get huge, so answer without computing one.

| n | n! | expected output |
|---|---|---|
| 5 | 120 | `1` |
| 10 | 3628800 | `2` |
| 25 | 15511210043330985984000000 | `6` |

```python
def trailing_zeros(n):
    zeros = 0
    while n > 0:
        n //= 5
        zeros += n
    return zeros

print(trailing_zeros(5), trailing_zeros(10), trailing_zeros(25))   # 1 2 6
```

**The idea.** A number ends with one zero for every time it can be divided by 10, and 10 = 2 × 5. So look for pairs of a 2 and a 5 among the numbers being multiplied. Every second number is even, so there are always enough 2s. The 5s run out first, and **counting the 5s** gives the answer.

How many 5s are there in 1 to 25?

- Every fifth number contains a 5: 5, 10, 15, 20 and 25. That is `25 // 5 = 5` of them. (`//` divides and drops the remainder.)
- 25 is 5 × 5, so it contains a **second** 5. `5 // 5 = 1` counts it.

The total is 5 + 1 = 6. Each round of the loop divides by 5 again, which counts the multiples of 5, then of 25, then of 125, and so on.

**Trap: stopping at `n // 5`.** For n = 25 that gives 5, one too few, because 25 brings two 5s. The mistake is easy to miss, since the short version is correct for every n below 25. Always test 25.

**Alternative.** Compute `math.factorial(n)`, turn it into text and count the zeros at the end. It is correct, but it builds a number with thousands of digits for n = 1000.

**Cost.** n shrinks to a fifth in every round, so there are only O(log n) rounds.

> "Zeros come from factors of 10, which is 2 times 5, and 2s are plentiful, so I count the 5s. I add n // 5, n // 25, and so on, which takes O(log n) steps."
