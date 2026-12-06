You write *what* to join; the planner decides *how*. There are three ways to execute a join, and `EXPLAIN` shows which one it chose: `Nested Loop`, `Hash Join` or `Merge Join`.

```sql
SELECT c.name, o.amount
FROM customers AS c
JOIN orders AS o
  ON o.customer_id = c.id;
```

**1. Nested loop.** For each row of one input (the **outer** side), look for matching rows in the other (the **inner** side). Without help, that is every pair: 4 × 4 = 16 comparisons, hopeless for millions. With an **index** on the inner side's join column, each outer row becomes one quick lookup. So nested loop wins when the outer side is **small** (say, 10 customers) and the inner side has an index.

**2. Hash join.** Two phases.
- **Build**: read the smaller input once and put every row into a **hash table** (an in-memory lookup structure that finds a key in one step) keyed by the join column, here `customers.id`.
- **Probe**: read the other input once; for each order, look up its `customer_id` in the hash table.

Each input is read just once, so this is the workhorse for joining **big, unsorted** inputs. Limits: it only works for equality (`=`) conditions, and the hash table needs memory.

**3. Merge join.** Sort both inputs by the join key (or get them already sorted from an index), then walk down both lists together like zipping two sorted piles: advance whichever side has the smaller key, and output a row whenever the keys match. Each input is read once. It shines when the inputs **arrive sorted** anyway; paying for two big sorts first can make it lose to a hash join.

**Who chooses?** The planner, from its row estimates (which come from statistics). That is why a bad estimate can produce the wrong join: believing the outer side has 1 row, it picks a nested loop, and when 300,000 rows arrive it does 300,000 lookups.

**Interview judgment:** don't say one algorithm is "the best". Say which fits which shape: few outer rows + index → nested loop; big unsorted equality join → hash; already sorted → merge. Then check the choice with `EXPLAIN ANALYZE`, especially estimated vs actual rows on the outer side.

> "Nested loop probes the inner side once per outer row: great for small outer inputs with an index. Hash join builds a hash table on one side and probes it with the other: the default for big equality joins. Merge join walks two sorted inputs together."
