The database has two basic ways to find the rows a `WHERE` asks for: read **the whole table**, or use **an index** to jump to the matching rows. Neither is always faster. The database picks one per query.

**Pages first.** A table is stored on disk in fixed-size blocks called **pages**; each page holds many rows. Reading data really means reading pages.

Imagine the shop has grown: `orders` now holds years of history, a million rows, with an index on `ordered_on`.

```sql
SELECT *
FROM orders
WHERE ordered_on = '2026-01-07';
```

**Full table scan.** The database reads every page from first to last and checks each row against the `WHERE`. PostgreSQL calls this a **Seq Scan** (sequential scan). Its cost grows with the size of the table, not with how many rows match.

**Index scan.** The database walks the B-tree index from root to leaf, finds the entries for that date, and follows each entry's pointer to the page holding that row. If that day had a handful of orders, it touches a few index pages plus a handful of table pages instead of all of them.

**So why not always use the index?** Each index hit means a separate **jump** to some page in the table, in no particular order. Now try:

```sql
SELECT *
FROM orders
WHERE ordered_on >= '2020-01-01';
```

If almost every order is from 2020 or later, the index would jump to nearly every page, one row at a time, often visiting the same page again and again. Reading all pages straight through is cheaper. So the database chooses the full scan, even though the index exists.

**Who decides?** The **planner**: the part of the database that chooses how to run a query. It estimates what fraction of rows will match (the **selectivity** of the condition). Few rows match: index scan. Many rows match: full scan. Tiny tables are usually scanned in full too, because they fit in a page or two.

**The judgment interviewers want.** "It's doing a full scan" is not automatically a bug. Ask how many rows match. A full scan over a filter that matches 2% of a big table is a problem (missing or unusable index); a full scan that returns 90% of the table is the right plan.

> "A full scan reads every page; an index scan jumps to only the matching rows. The planner estimates how many rows match: few means index, many means full scan, because many random jumps cost more than one sequential read."
