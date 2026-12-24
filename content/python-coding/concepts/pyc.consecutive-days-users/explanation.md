**Problem.** Each record says that a user logged in on a day. Return the users who logged in on at least **three calendar days in a row**. The records are in no useful order, and one user can log in twice on the same day.

| user | days with a login | three in a row? |
|---|---|---|
| Mia | Apr 30, May 1, May 2 | yes |
| Omar | Apr 29, Apr 30 (twice), May 2 | no |

```python
from collections import defaultdict
from datetime import date, timedelta

DAY = timedelta(days=1)

def three_day_users(logins):
    days, found = defaultdict(set), set()
    for user, day in logins:
        days[user].add(day)
    for user, ds in days.items():
        for d in ds:
            if d + DAY in ds and d + 2 * DAY in ds:
                found.add(user)
    return sorted(found)

logins = [
    ("Omar", date(2026, 4, 29)), ("Mia", date(2026, 4, 30)),
    ("Omar", date(2026, 4, 30)), ("Omar", date(2026, 4, 30)),
    ("Mia", date(2026, 5, 1)), ("Omar", date(2026, 5, 2)),
    ("Mia", date(2026, 5, 2)),
]
print(three_day_users(logins))   # ['Mia']
```

**The idea.** Give each user a **set** of days. A set keeps each value once, so a second login on the same day changes nothing. A `defaultdict(set)` is a dictionary that creates an empty set for each new user.

Then treat each day as a possible **first day** of a run and ask two questions: is the next day in the set? And the day after that? If both are, the user is found.

A `timedelta` is a length of time. Adding one day to a real `date` follows the calendar, so Apr 30 plus one day is May 1.

**Trap: counting days.** Omar also has three different days, but May 1 is missing. Having three days is not enough. They must follow each other.

**Cost.** Each question to a set takes about the same short time, however big the set is. So n logins take about O(n) time.

> "I collect each user's distinct days in a set. For every day I check whether the next two days are in the set as well. Set lookups are quick, so it is about O(n), and duplicates and month ends take care of themselves."
