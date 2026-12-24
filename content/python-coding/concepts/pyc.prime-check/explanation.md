**Problem.** A **prime** is a whole number, 2 or bigger, that only 1 and itself divide with nothing left over. Return `True` if `n` is prime, otherwise `False`.

| n | expected output |
|---|---|
| 29 | `True` |
| 15 | `False` (3 × 5) |
| 1 | `False` (below 2) |

```python
def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

print(is_prime(29), is_prime(15), is_prime(1))   # True False False
```

**The idea.** Try each divisor `d`, starting from 2. `n % d` is the **remainder**: what is left after splitting `n` into groups of `d`. A remainder of 0 means `d` divides `n`, so `n` is not prime and we can stop at once.

**Why stop when `d * d` passes `n`?** Divisors come in pairs: 15 = 3 × 5. If both numbers in a pair were bigger than the square root of `n`, their product would be bigger than `n`. So the smaller one is never past the square root. If we find nothing up to there, there is nothing to find. For 29 we only try 2, 3, 4 and 5.

**Cost.** About √n steps, written O(√n), instead of the n steps needed to try every number.

**Traps.** Forgetting that 0 and 1 are not prime. Writing `d * d < n` instead of `<=`: then 9 and 25 look prime, because their only divisor to find (3 or 5) is exactly the square root.

**Listed in public interview-prep sources:** Infosys; data engineer, data scientist, data analyst roles. Sources: [Board Infinity](https://discuss.boardinfinity.com/t/latentview-assistant-manager-data-analytics-interview-questions-experience-guide/23384), [Internshala](https://internshala.com/blog/?p=25981), [Medium (Day 92 series)](https://medium.com/@krthiak/pyspark-sql-and-python-hands-on-interview-questions-day-92-of-100-days-of-data-engineering-ai-ef14419c98a6), [Analytics Vidhya](https://www.analyticsvidhya.com/blog/2021/05/popular-coding-questions-asked-in-data-science-interviews/), [Educative](https://www.educative.io/blog/infosys-coding-interview-questions).

> "Numbers below 2 are not prime. Otherwise I try divisors from 2 while d times d is at most n, because the smaller factor of any pair is never past the square root. That is O(√n)."
