Every dynamic programming (DP) solution rests on two decisions: the **state**, what `dp[i]` means in plain words, and the **transition**, the rule that builds `dp[i]` from smaller states. Get those right and the code is a short loop.

Why care: interviewers say candidates fail DP by jumping to a table before saying what a cell means. "Climbing stairs" and "house robber" are the standard warm-ups.

**Climbing stairs.** You climb `n` stairs, one or two at a time. How many different ways are there?

1. **State.** `dp[i]` = the number of ways to reach stair `i`.
2. **Transition.** Ask "what was my last move?" You reached stair `i` either with a 1-step from `i-1` or a 2-step from `i-2`. Those are different ways, so add them: `dp[i] = dp[i-1] + dp[i-2]`.
3. **Base cases.** `dp[0] = 1` (standing at the bottom, one way: do nothing) and `dp[1] = 1`.
4. **Order.** Small `i` first, so both inputs already exist.
5. **Answer.** `dp[n]`.

```python
def climb(n):
    dp = [1, 1] + [0] * (n - 1)
    for i in range(2, n + 1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]

print(climb(5))   # 8   (table: 1, 1, 2, 3, 5, 8)
```

**Same recipe, new problem: house robber.** Houses in a row hold money `[2, 7, 9, 3, 1]`; you may not rob two neighbours. State: `dp[i]` = the most money from houses `0..i`. Last choice: skip house `i` (keep `dp[i-1]`) or rob it, which rules out house `i-1` (`dp[i-2] + money[i]`). Transition: `dp[i] = max(dp[i-1], dp[i-2] + money[i])`. The table fills as 2, 7, 11, 11, 12, so the answer is 12 (2 + 9 + 1).

**Why it works.** The state is chosen so that the answer for `i` only depends on a few smaller states. The question "what was the last step or choice?" splits all possibilities into a few groups, and each group is a smaller state you already solved. Both problems take O(n) time.

> "I define the state in words, dp[i] = ways to reach stair i, then the transition from the last choice: dp[i] = dp[i-1] + dp[i-2]. Then base cases, a fill order where inputs come first, and the answer cell."
