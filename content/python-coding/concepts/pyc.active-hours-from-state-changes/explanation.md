**Problem.** A log, sorted by time, records each customer switching on or off. Return the active hours per customer and day.

| customer | time | state |
|---|---|---|
| A | 1 May 09:00 | on |
| B | 1 May 10:00 | on |
| A | 1 May 12:00 | off |
| B | 1 May 14:00 | off |
| A | 1 May 21:00 | on |
| A | 2 May 02:00 | off |

Expected: A on 1 May **6** hours, B on 1 May **4**, A on 2 May **2**.

```python
from collections import defaultdict
from datetime import datetime, time, timedelta

DAY = timedelta(days=1)
HOUR = timedelta(hours=1)

def split(start, end):
    while start < end:
        midnight = datetime.combine(start + DAY, time())
        stop = min(end, midnight)
        yield start.date(), (stop - start) / HOUR
        start = stop

def active_hours(log):
    on_since = {}
    active = defaultdict(float)
    for cust, t, state in log:
        if state == "on":
            on_since[cust] = t
        else:
            start = on_since.pop(cust)
            for day, h in split(start, t):
                active[cust, day] += h
    return active
```

**The idea.** An `on` only tells us that a stretch began, so remember its time in `on_since`, one entry per customer. The matching `off` ends the stretch, and now its length is known. One entry per customer keeps A and B apart, even though their rows are mixed.

`split` cuts a stretch at every midnight. `midnight` is the start of the next day. Each piece ends at midnight or at the real end, whichever comes first. `yield` hands out one piece at a time. Dividing by `HOUR` turns a time difference into a number.

**Trap: midnight.** A is on from 21:00 to 02:00. Simply subtracting gives 5 hours, all booked on 1 May. In truth 3 belong to 1 May and 2 to 2 May.

**Ask about bad logs:** two `on` rows in a row, an `off` without an `on`, or a customer still on when the log ends. The code above assumes clean pairs.

> "I store each customer's last on time in a dictionary. At the off I have a stretch, I cut it at midnight, and add each piece to that customer and day."
