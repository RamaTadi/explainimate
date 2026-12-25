**Problem.** A **funnel** is a series of stages that people pass through, with fewer people at each one. For every stage, count the different users who reached it, and the percentage who came on from the stage before.

`events(user_id, step, stage)` has one row per event:

| step | stage | user_id of each event |
|---|---|---|
| 1 | view | 1, 1, 2, 3, 4, 5 |
| 2 | cart | 1, 2, 3, 4 |
| 3 | checkout | 1, 3 |
| 4 | purchase | 3 |

Expected output:

| stage | users | pct |
|---|---|---|
| view | 5 | NULL |
| cart | 4 | 80.0 |
| checkout | 2 | 50.0 |
| purchase | 1 | 50.0 |

**Solution**

```sql
WITH reached AS (
  SELECT step, stage, COUNT(DISTINCT user_id) AS users
  FROM events
  GROUP BY step, stage)
SELECT stage, users,
  ROUND(100.0 * users /
    LAG(users) OVER (ORDER BY step), 1) AS pct
FROM reached
ORDER BY step;
```

**The idea.** First make one row per stage. `COUNT(DISTINCT user_id)` counts people and not events: user 1 viewed twice but is one user. Then `LAG(users)` reads the count from the row before, which is the previous stage. This stage divided by the previous one is the **step-to-step conversion**. The first stage has nothing before it, so its percentage is NULL ("no value").

This counts each stage on its own. It assumes that nobody skips a stage, for example by opening the checkout from a saved link. If people can skip, ask whether to count only users who also reached all earlier stages.

**Trap: sorting by the stage name.** `LAG(users) OVER (ORDER BY stage)` follows the alphabet: cart, checkout, purchase, view. Then `view` is divided by `purchase`, giving 500 percent. A funnel needs an explicit order, here the `step` number. If the table has none, create it with `CASE`.

> I count distinct users per stage, then divide each count by the previous stage's count using LAG, ordered by the stage's position in the funnel.
