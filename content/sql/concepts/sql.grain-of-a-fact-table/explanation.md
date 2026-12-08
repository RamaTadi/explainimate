The **grain** of a fact table is what exactly **one row stands for**. "One row per item on an order" is a grain. "One row per day" is another. It is the first decision when you design a fact table, and every row must follow it.

Why care: "what is the grain of a fact table?" is a standard warehouse question, and a wrong or mixed grain silently produces wrong totals.

**Same sales, two grains.** The shop's `fact_sales` stores one row per item sold. Its six rows hold a date, customer, product and amount each. A daily table stores one row per day instead:

```sql
SELECT date_key, SUM(amount) AS amount
FROM fact_sales
GROUP BY date_key;
-- 20260105 30.00 | 20260107 12.50
-- 20260211  8.00 | 20260214 45.00
```

Six rows became four. Across years of real sales, the daily table is far smaller.

**What each grain can answer.** The daily table has lost `customer_key` and `product_key`. It can answer "revenue per day", but not "revenue per category" or "what did Asha buy?". The item-level table answers all three.

**Roll up, never down.** You can always add fine rows up to a coarser grain with `GROUP BY`. You can never split a daily total back into the items that made it. That is why warehouses usually keep the **finest practical grain** (often called the atomic grain) and build coarser summary tables from it when speed matters.

**Never mix grains.** If someone inserts a "daily total" row into the item-level table, every sum counts that day twice:

```sql
SELECT SUM(amount) FROM fact_sales;
-- 95.50 with item rows only
-- 125.50 after a 30.00 daily-total row is added
```

SUM and COUNT assume every row is the same kind of thing. Different grains belong in different fact tables.

**How to state it.** Write the grain as one plain business sentence, such as "one row per product on each order line", before choosing columns. The dimensions and measures follow from it.

> The grain is what one fact row represents, declared before anything else. A finer grain means more rows but more questions answered, because you can roll up but never drill below the grain. All rows must share one grain, or sums double-count.
