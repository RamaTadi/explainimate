**SCD Type 3** keeps a little history by adding a **column** for the previous value. The dimension still has one row per customer, now with `current_city` and `previous_city`.

Why care: "Type 1 vs 2 vs 3?" is a classic modelling question, and Type 3 is the one people half-remember. Its defining trait is what it forgets.

**The example.** Asha (`customer_id` 1) lives in Pune. Her row is `current_city = 'Pune'`, `previous_city = NULL`. She moves to Mumbai:

```sql
UPDATE dim_customer
SET previous_city = current_city,   -- Pune shifts across
    current_city  = 'Mumbai'
WHERE customer_id = 1;
-- 1 | Asha | current_city Mumbai | previous_city Pune
```

On the right-hand side of `SET`, SQL reads the values from *before* the update, so `previous_city` gets Pune.

**What it gives you.** One row, two views. A report can group sales by `current_city` or by `previous_city`, so you can show the same numbers "before and after" side by side. The classic use: the company redraws its sales regions and wants to compare results under the old and the new regions for a while.

**What it loses.** Only one step of history fits. When Asha moves again, to Delhi, Mumbai shifts into `previous_city` and **Pune is gone for good**. Type 3 also does not say *when* the change happened, and every past fact still groups under whichever column you pick, not under the city she lived in at the time of the sale.

**Type 1 vs 2 vs 3.**

| | on change | history kept | rows per customer |
|---|---|---|---|
| Type 1 | overwrite | none | 1 |
| Type 2 | close old row, add new dated row | all of it | one per version |
| Type 3 | shift into a "previous" column | one step | 1 |

**Judgment.** Type 3 is rare. Choose it only when the business needs a simple before-and-after comparison of one attribute. If anyone needs the value **as it was when each sale happened**, use Type 2.

> SCD Type 3 adds a previous-value column: on a change the current value shifts into previous_city and the new value replaces it. It keeps one row per key but only one step of history, so a second change loses the oldest value. Use it for before-and-after comparisons.
