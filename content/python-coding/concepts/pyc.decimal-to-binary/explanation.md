**Problem.** Given a whole number that is zero or more, return its **binary** form as text, without using `bin`. Binary writes numbers with only 0 and 1. Each digit is called a **bit**.

| n | expected output |
|---|---|
| 13 | `"1101"` |

From right to left, the bits stand for 1, 2, 4, 8 and so on. So 1101 means 8 + 4 + 0 + 1 = 13.

```python
def to_binary(n):
    if n == 0:
        return "0"
    bits = ""
    while n > 0:
        bits = str(n % 2) + bits
        n = n // 2
    return bits

print(to_binary(13))   # 1101
```

**The idea.** Divide by 2 again and again. `n % 2` is the **remainder**, the part left over: 1 for an odd number, 0 for an even one. That is exactly the last bit. `n // 2` is the whole part of the division, and it holds the bits that are still to come.

| n | n // 2 | n % 2 | bits |
|---|---|---|---|
| 13 | 6 | 1 | `1` |
| 6 | 3 | 0 | `01` |
| 3 | 1 | 1 | `101` |
| 1 | 0 | 1 | `1101` |

**Trap: the order of the bits.** The remainders arrive last bit first, so each new one goes **in front**. With `bits + str(n % 2)` the text comes out backwards: 1011, which is 11.

Zero needs its own line. The loop never runs for 0, and without the check the function would return an empty text.

**Cost.** n is halved every turn, so even one million needs only 20 turns. That is O(log n).

**Alternative.** Python has this built in: `bin(13)` gives `'0b1101'`, and `bin(13)[2:]` removes the `0b` at the front.

**Listed in public interview-prep sources:** Infosys; data analyst roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "I divide by two until I reach zero and put each remainder in front of the text, because the remainders come out last bit first. Zero is handled separately."
