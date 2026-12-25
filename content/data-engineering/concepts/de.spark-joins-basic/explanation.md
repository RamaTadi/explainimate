A join in Spark works like a SQL inner join: match rows from two tables on a key. The difference is that both tables are split into **partitions** (chunks of rows) on many machines, and matching rows usually start out on different machines.

Why care: joins are often the most expensive step of a Spark job, and "how does a join work in Spark?" is a standard interview question.

**The example.**

```python
orders.join(customers, orders.customer_id == customers.id)
```

An order for customer 7 sits in a partition on executor 1. Customer 7's row sits on executor 3. A **task** (one unit of work) only sees the rows of its own partition, so no task can match them where they are.

**Step 1: shuffle both sides.** Spark sends every row to partition number `hash(key) % N`. A **hash** turns the key into a number; `% N` keeps the remainder, picking one of N partitions. Both tables use the **same function and the same N**, so every row with key 7, from either table, lands in the **same partition**. This regrouping across the network is a **shuffle**, and here it happens to *both* tables.

**Step 2: join each partition locally.** Now every partition holds all the orders and all the customers for its keys. Each task joins just its own pair, with no more network traffic. For two large tables Spark's default is a **sort-merge join**: sort both sides by the key, then walk them together like a zipper, matching equal keys.

**Why it costs.** Both whole tables cross the network and are written to local shuffle files. In the plan printed by `explain()`, you see an `Exchange` (shuffle) and a `Sort` on each side, under a `SortMergeJoin`.

**How to avoid it.**
- If one table is small, copy it to every executor instead: a **broadcast join** (next lesson). The big table does not move.
- If both tables are stored already split by the join key (bucketed), Spark can skip the shuffle.

> Spark can only join rows that are in the same partition, so it shuffles both tables by hash of the join key, sending matching keys to the same partition, then each task joins its pair locally, usually with a sort-merge join. The double shuffle is the cost.
