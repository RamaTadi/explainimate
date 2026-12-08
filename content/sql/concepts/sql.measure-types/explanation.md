A **measure** is a number in a fact table. Not every measure can be added up. Measures come in three kinds, by **which dimensions SUM works across**.

Why care: "why can you not sum account balances across time?" is a classic warehouse question, and summing the wrong measure gives confident, wrong reports.

**Additive: sum across everything.** Sales `amount` can be added across products, stores and days. Revenue for Pune in January plus Pune in February is Pune's revenue for both months. Most event measures (amount, quantity) are additive.

**Semi-additive: sum across some dimensions, not time.** A bank stores each account's balance at each month end:

```sql
-- fact_balance: month_end | account | balance
-- 2026-01-31 | Asha | 100.00
-- 2026-01-31 | Ben  |  50.00
-- 2026-02-28 | Asha | 100.00
-- 2026-02-28 | Ben  |  70.00
```

Across accounts on one date, SUM is right: the bank held 150.00 in January. Across time it is wrong: Asha's two rows sum to 200.00, but she only ever had 100.00. A balance is a **level at a point in time**, so adding two months counts the same money twice. Across time, take the **last value** of the period (the closing balance) or the **average**:

```sql
SELECT account, AVG(balance) AS avg_balance
FROM fact_balance
GROUP BY account;
-- Asha 100 | Ben 60
```

Stock on hand and number of employees behave the same way.

**Non-additive: never sum.** Ratios, percentages and unit prices cannot be added across any dimension. Tea has a 50% margin on 100.00 revenue; Mug has 10% on 900.00. Adding gives 60% and averaging gives 30%, both wrong. Store the **additive parts** instead, profit and revenue, and divide after summing:

```sql
SELECT SUM(profit) / SUM(revenue) AS margin
FROM product_sales;
-- 0.14  (140 / 1000)
```

**How to tell them apart.** Ask: "if I add two rows, does the result mean something?" For events, usually yes. For levels, only within one moment. For ratios, never.

> Additive measures like sales sum across every dimension. Semi-additive ones like balances sum across accounts but not across time, where you use the closing value or an average. Non-additive ones like ratios never sum: store numerator and denominator and divide after aggregating.
