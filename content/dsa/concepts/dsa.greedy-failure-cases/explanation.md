A greedy rule fails when the best-looking choice leaves a worse problem to finish. Coin change is the classic **counterexample** (one concrete input where the rule gives a wrong answer).

Why care: "does greedy always work for coin change?" is common. The strong answer is "no", plus the input that proves it.

**The problem.** Make an amount using the fewest coins, with unlimited coins of each value. The greedy rule takes the largest coin that still fits, again and again.

```python
def greedy(amount, coins):
    count = 0
    for c in sorted(coins, reverse=True):   # largest coin first
        while amount >= c:
            amount -= c
            count += 1
    return count

def fewest(amount, coins):                  # tries every first coin
    if amount == 0:
        return 0
    return 1 + min(fewest(amount - c, coins) for c in coins if c <= amount)

print(greedy(6, [1, 3, 4]), fewest(6, [1, 3, 4]))   # 3 2

for a in range(1, 11):
    if greedy(a, [1, 3, 4]) != fewest(a, [1, 3, 4]):
        print(a, end=" ")                   # 6 10
```

**What goes wrong.** For 6, greedy takes 4 and is left with 2, which needs two 1-coins: **4 + 1 + 1, three coins**. Taking 3 first leaves 3, which is one coin: **3 + 3, two coins**. Greedy judged each coin by its size alone, but the right first coin depends on **what is left after it**.

**How to find a counterexample.** Write a slow but surely correct version, here `fewest`, which tries every first coin and keeps the best. Compare it with greedy on small inputs. The loop finds two failures, 6 and 10. One is enough: a rule that is wrong on any input is not a correct algorithm.

**It depends on the coins.** With everyday coins 1, 5, 10 and 25, largest-first is always optimal. So ask "is greedy safe for these inputs?", and unless you can explain why, assume it is not.

**The fix.** `fewest` is correct but slow: it solves the same smaller amounts again and again. Saving each amount's answer turns it into **dynamic programming** (solving a problem by reusing saved answers to smaller versions of it), a later lesson.

> "No. With coins 1, 3, 4 and amount 6, largest-first gives 4 + 1 + 1, three coins, but 3 + 3 needs two. Greedy ignores what the choice leaves behind. One counterexample disproves a greedy rule; use dynamic programming instead."
