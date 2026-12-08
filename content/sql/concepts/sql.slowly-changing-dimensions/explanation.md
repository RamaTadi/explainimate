A **slowly changing dimension** (SCD) is a dimension attribute that changes now and then, such as a customer's city. The question is: when it changes, what happens to history? There are three classic answers, called Type 1, 2 and 3.

**The example.** Asha (`customer_id` 1, the source system's id) lives in Pune and has two sales, 30.00 and 8.00. On 2026-03-01 she moves to Mumbai, then buys for 20.00. A report shows revenue by city.

**Type 1: overwrite.** Update the row: `city = 'Mumbai'`. Simple, but **history is lost**. Her Pune sales now count under Mumbai: the report says Mumbai 58.00. Use Type 1 to fix mistakes (a misspelled name) or when nobody needs the old value.

**Type 2: add a new row.** Close the old row and insert a new one with a **new surrogate key** (a warehouse-made id) and validity dates:

```sql
UPDATE dim_customer
SET valid_to = '2026-02-28', is_current = FALSE
WHERE customer_id = 1 AND is_current;

INSERT INTO dim_customer
  (customer_key, customer_id, name, city, valid_from, valid_to, is_current)
VALUES (5, 1, 'Asha', 'Mumbai', '2026-03-01', '9999-12-31', TRUE);
```

Old facts still point at key 1 (Pune); the new sale gets key 5 (Mumbai). The report now says **Pune 38.00, Mumbai 20.00**: every sale stays with the city she lived in at the time. This is why warehouses use surrogate keys: `customer_id` 1 now has two rows, so it cannot be the primary key. New facts must look up the **current** row (`is_current`) when they load.

**Type 3: add a "previous" column.** One row with `city = 'Mumbai'` and `previous_city = 'Pune'`. It keeps only **one** step of history, and all facts still group under the current city. It suits a one-off before-and-after comparison, such as old versus new sales regions.

**Judgment.** Decide per attribute, by asking: must reports show the value **as it was when each fact happened**? Then Type 2. Corrections and attributes nobody tracks over time: Type 1. Type 2 makes the dimension grow and queries must pick the right row, so do not use it for everything.

> "An SCD is a dimension attribute that changes over time. Type 1 overwrites and loses history. Type 2 closes the old row and adds a new dated row with a new surrogate key, so old facts keep the old value. Type 3 keeps one previous value in an extra column."
