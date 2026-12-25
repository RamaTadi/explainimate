A **CROSS JOIN** pairs **every row of one table with every row of the other**. It has no matching condition. The result is called the **Cartesian product**: every possible combination.

Why care: "what if you forget the join condition?" is a classic interview question, and an accidental cross join is a classic bug.

**The smallest example.** The shop wants a report grid: every customer for every month. A small `months` table holds Jan, Feb and Mar.

```sql
SELECT c.name, m.month
FROM customers AS c
CROSS JOIN months AS m;
-- Asha | Jan    Asha | Feb    Asha | Mar
-- Ben  | Jan    Ben  | Feb    Ben  | Mar
-- ... 12 rows
```

**How it works.** Each of the 4 customers is paired with each of the 3 months. So the row count is simply the two counts **multiplied**: 4 × 3 = 12. Nothing is tested and nothing is thrown away.

Compare this with an inner join. An inner join starts from the same idea, every pair, and then keeps only the pairs where `ON` is true. A cross join is that first step on its own.

**When it is useful.** Building every combination on purpose: each customer × each month, each size × each colour. A later join can then fill in the real numbers, so empty months show as zero instead of disappearing.

**When it is a bug.** Listing two tables in `FROM` separated by a comma is also a cross join:

```sql
SELECT c.name, o.id
FROM customers AS c, orders AS o;   -- 16 rows, no error
```

4 customers × 4 orders = 16 rows: every order shown next to every customer, so 12 of the rows pair an order with a customer who never placed it. The intended condition, `WHERE o.customer_id = c.id`, was forgotten.

On real tables this explodes. 10,000 customers × 50,000 orders is 500 million rows (illustrative numbers), enough to stall a database.

In PostgreSQL, `JOIN` written without `ON` is a syntax error, which catches the mistake early. The comma form gives no such warning, which is one reason to prefer explicit `JOIN ... ON`.

> "A cross join returns the Cartesian product, every row paired with every row, so the row count is the product of the two tables' counts. It's useful for generating combinations, and it's what you get by accident when a join condition is missing."
