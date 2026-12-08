A fact table's grain (what one row stands for) decides its **type**. Warehouses use three: one row per **event**, one row per **period**, or one row per **process**. The same shop needs all three.

**1. Transaction fact table: one row per event.** Each sale is a row: date, product, quantity. Rows are **inserted once and never changed**, and a day with no sales has no rows. Measures such as quantity and amount can be summed in every direction.

```sql
-- fact_sales: date_key | product_key | quantity
-- 20260105 | 10 | 2
-- 20260107 | 10 | 1      (nothing sold on 20260106: no row)
```

**2. Periodic snapshot: one row per thing per period.** To report stock, take a picture at the end of each day: one row per product per day with `units_on_hand`. A row appears **every period, even when nothing happened**, so the table grows steadily.

```sql
-- fact_stock_daily: date_key | product_key | units_on_hand
-- 20260105 | 10 | 48
-- 20260106 | 10 | 48     (no sales, still a row)
-- 20260107 | 10 | 47
```

The trap: a level like stock **cannot be summed over time**. 48 + 48 + 47 = 143 units means nothing. Take the last day's value or an average. Summing across products on one day is fine.

**3. Accumulating snapshot: one row per process.** To track how orders move, keep one row per order with a column for each milestone date. The row is inserted when the order is placed, with later dates empty (`NULL`), and **updated in place** as each milestone arrives.

```sql
-- fact_order_fulfilment
-- order_id | ordered_on | shipped_on | delivered_on | days_to_ship
-- 101      | 2026-01-05 | 2026-01-07 | 2026-01-09   | 2
```

It answers pipeline questions: average days to ship, orders still waiting. It is the one fact type that is routinely updated.

**Judgment.** Ask what the question is about. Something that **happened**: transaction. A **level at a point in time** (stock, balance): periodic snapshot. A **process with a start and finish**: accumulating snapshot. Mixing them in one table breaks its grain and its sums.

> "Transaction facts hold one row per event and are insert-only. Periodic snapshots hold one row per thing per period, even with no activity, and their levels must not be summed over time. Accumulating snapshots hold one row per process, updated as each milestone date arrives."
