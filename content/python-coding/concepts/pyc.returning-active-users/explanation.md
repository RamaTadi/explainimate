**Problem.** Each purchase has a day and a user, in no useful order. Return the users with **any two purchases at most 7 days apart**.

| user | purchase days in June | close pair? |
|---|---|---|
| Li | 6, 13 | yes: 7 days |
| Mia | 3, 18, 22 | yes: 18 and 22 |
| Omar | 1, 11 | no: 10 days |

```python
from datetime import date

def returning_users(purchases):
    last = {}
    active = set()
    for day, user in sorted(purchases):
        if user in last:
            if (day - last[user]).days <= 7:
                active.add(user)
        last[user] = day
    return sorted(active)

days = [(13, "Li"), (3, "Mia"), (1, "Omar"), (22, "Mia"),
        (6, "Li"), (11, "Omar"), (18, "Mia")]
purchases = [(date(2026, 6, d), user) for d, user in days]
print(returning_users(purchases))   # ['Li', 'Mia']
```

**The idea.** Sort all purchases by day. Then one pass is enough: the dictionary `last` remembers the most recent purchase of each user. For every new purchase, subtract the remembered day. If the gap is at most 7 days, the user goes into `active`. Either way, the new purchase becomes the remembered one.

Why is it enough to look at the previous purchase? In sorted order it is always the **closest** earlier one. If that one is too far away, all older ones are even further.

Subtracting two dates gives a length of time, and `.days` reads it as a whole number.

**Trap: comparing with the first purchase.** Mia's gaps from June 3 are 15 and 19 days, so Mia would be missed. The close pair is 18 and 22. That is why `last[user] = day` must run for **every** purchase.

**Ask the interviewer.** Do two purchases on the same day count? Here they do, because a gap of 0 is at most 7. If they shouldn't, test `1 <= gap <= 7` and remove same-day repeats first.

**Cost.** Sorting n purchases takes O(n log n). The pass after it is O(n).

> "I sort by day and keep each user's last purchase in a dictionary. If a new purchase is at most 7 days after the last one, the user qualifies. Then I update the last purchase every time. Sorting makes it O(n log n)."
