**Problem.** How many different users clicked at least one ad of brand 7?

`ads`:

| ad_id | brand_id |
|---|---|
| 1 | 7 |
| 2 | 7 |
| 3 | 9 |

`clicks`:

| click_id | user_id | ad_id |
|---|---|---|
| 101 | u1 | 1 |
| 102 | u2 | 2 |
| 103 | u1 | 2 |
| 104 | u3 | 3 |
| 105 | u2 | 2 |
| 106 | u4 | 1 |

Expected output: `3` (users u1, u2 and u4).

**Solution**

```sql
SELECT COUNT(DISTINCT c.user_id) AS users
FROM clicks AS c
JOIN ads AS a ON a.ad_id = c.ad_id
WHERE a.brand_id = 7;
```

**The idea.**

1. A click stores only the ad's id. The `JOIN` looks up that ad and adds its brand to the click.
2. `WHERE` keeps the clicks on brand 7. Click 104 is for brand 9, so it is dropped.
3. `COUNT(DISTINCT user_id)` counts each user once, however many clicks they made.

**Trap: counting clicks instead of people.** Five clicks are left after the filter, so `COUNT(*)` returns 5. `COUNT(user_id)` without `DISTINCT` returns 5 as well. Whenever a question asks "how many users", check whether one user can have several rows.

**Listed in public interview-prep sources:** Meta, Amazon; data engineer, data analyst roles. Sources: [dev.to](https://dev.to/gowthampotureddi/meta-data-engineering-interview-questions-top-topics-problems-solutions-304g), [dev.to](https://dev.to/gowthampotureddi/amazon-data-engineering-interview-questions-prep-37nm).

> I join clicks to ads to get the brand, filter to brand 7, and use COUNT(DISTINCT user_id), because one user can click many times.
