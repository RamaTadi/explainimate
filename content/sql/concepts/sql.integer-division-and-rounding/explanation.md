When both sides of a division are **integers** (whole numbers), SQL returns an integer and **throws the fraction away**. So `7 / 2` is `3`, not `3.5`.

Why care: this silently breaks percentages and averages. "Why does 5/2 return 2?" and "ROUND vs CEIL vs FLOOR?" are common fresher questions.

```sql
SELECT 7 / 2;          -- 3     (the .5 is dropped)
SELECT -7 / 2;         -- -3    (dropped toward zero)
SELECT 3 / 4;          -- 0     (!)
SELECT 3 * 100.0 / 4;  -- 75.0000000000000000
```

**The trap.** Say 3 of 4 orders were large and you compute the share as `large_count / total_count`. Both counts are integers, so the answer is `0`, with no error and no warning. The report shows 0% instead of 75%.

**The fix: make one side a decimal.** As soon as one side is a `NUMERIC` (an exact decimal type), the division keeps its fraction. Write a decimal literal, as in `100.0 * large / total`, or cast with `CAST(large AS NUMERIC)`. `NUMERIC` stores digits exactly, so `10.00 / 3` gives `3.3333333333333333` with no binary rounding errors, which is why it is the type for money.

**Then round for display.** `ROUND(value, n)` keeps `n` digits after the decimal point:

```sql
SELECT ROUND(10.00 / 3, 2);  -- 3.33
SELECT ROUND(2.345, 2);      -- 2.35
```

**The tie rule.** A value exactly halfway, like 2.5, is a **tie**. For `NUMERIC` values PostgreSQL rounds ties **away from zero**: `ROUND(2.5)` is 3 and `ROUND(-2.5)` is -3. (Floating-point values follow a different tie rule, one more reason money stays in `NUMERIC`.)

**Always up, always down.**

- `CEIL(x)` (ceiling) rounds **up** to the next whole number: `CEIL(2.1)` is 3. Useful for "how many pages of 10 rows?".
- `FLOOR(x)` rounds **down**: `FLOOR(2.9)` is 2.
- On negatives, "up" still means toward the larger number: `CEIL(-2.1)` is -2 and `FLOOR(-2.1)` is -3.

> Integer divided by integer stays an integer, so 3/4 is 0; make one side NUMERIC to keep the fraction. ROUND rounds to n places with ties away from zero for NUMERIC, CEIL always rounds up and FLOOR always rounds down.
