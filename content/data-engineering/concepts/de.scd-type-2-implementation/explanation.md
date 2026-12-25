An **SCD Type 2** dimension (slowly changing dimension, Type 2) keeps **one row per version** of a customer, product or other entity. When a tracked attribute changes, the old row is closed and a new row is added, so the table remembers what was true at every date.

Why care: "Which columns do you add for SCD Type 2?" and "How do you find the value as of a date?" are standard interview questions.

**The columns.**
- `customer_key`: the **surrogate key**, a number the warehouse generates. Each version gets its own, so facts can point at one exact version.
- `customer_id`: the **natural key** from the source. It repeats once per version.
- The tracked attributes, here `city`.
- `valid_from` and `valid_to`: the window when this version was true. Here `valid_to` is exclusive: the version ends just before it. The current row gets a far-future date such as `9999-12-31`.
- `is_current`: true only on the latest version, for fast lookups.

**A change, in two writes.** Asha (`customer_id` 101) moves from Pune to Mumbai on 2026-03-01:

```sql
UPDATE dim_customer                       -- 1. close the old version
SET valid_to = '2026-03-01', is_current = FALSE
WHERE customer_id = 101 AND is_current;

INSERT INTO dim_customer                  -- 2. open the new version
  (customer_id, city, valid_from, valid_to, is_current)
VALUES (101, 'Mumbai', '2026-03-01', '9999-12-31', TRUE);
```

The insert gets a new `customer_key` (say 7) automatically. Row 1 keeps Pune, so sales from February still report under Pune.

**As-of query.** Where did Asha live on 2026-02-15?

```sql
SELECT city FROM dim_customer
WHERE customer_id = 101
  AND valid_from <= '2026-02-15' AND '2026-02-15' < valid_to;   -- Pune
```

Because each window starts exactly where the previous one ends, every date matches **exactly one** row: no gaps, no overlaps. Some teams store the day before as an inclusive end and use `<=` instead; pick one rule and use it everywhere.

**Loading facts.** A new sale looks up the row with `is_current = TRUE` and stores its key (7). Old sales keep key 1, so history never moves.

> SCD Type 2 adds a surrogate key, valid_from, valid_to and is_current. A change closes the current row and inserts a new open one. As-of queries pick the row whose window contains the date; new facts use the current row's key.
