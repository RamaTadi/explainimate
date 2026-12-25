**Problem.** A price is written down only on days when it changes. Fill every other day with the last known price. The rows arrive in no particular order.

| day | price | expected |
|---|---|---|
| 2 | 20 | 20 |
| 5 | 35 | 35 |
| 3 | | 20 |
| 1 | | (nothing known yet) |
| 6 | | 35 |
| 4 | | 20 |

`df` is a pandas **DataFrame**, a table with named columns. pandas shows a missing number as `NaN`.

```python
import pandas as pd

def fill_gaps(df):
    df = df.sort_values("day")
    filled = df["price"].ffill()
    return df.assign(price=filled)

df = pd.DataFrame({"day": [2, 5, 3, 1, 6, 4],
                   "price": [20, 35, None, None, None, None]})
print(fill_gaps(df).to_string(index=False))
```

```text
 day  price
   1    NaN
   2   20.0
   3   20.0
   4   20.0
   5   35.0
   6   35.0
```

**The idea.** `ffill` is short for **forward fill**. It walks down the column and remembers the last value it saw. An empty cell gets that remembered value. A new value replaces it.

`ffill` knows nothing about days. It simply uses the row **above**. So `sort_values("day")` must come first, to make "the row above" mean "the day before".

Day 1 stays empty, because no price is known before it. Ask what the interviewer wants there: leave it, drop the row, or use a starting price.

**Trap: forgetting to sort.** In the original order, day 3 stands right below day 5 and would get 35, a price that did not exist until two days later. Using later information by mistake makes reports and prediction models wrong, and there is no error message.

**When is it a good idea?** When a value really stays the same until it changes, such as a price, a status or an address. Do not carry forward daily sales: a missing day does not mean "same as yesterday".

> "I sort by time, then call ffill, which carries the last known value down into the gaps. Values missing at the very start stay missing. With several products I would do it per product, so prices never leak from one to another."
