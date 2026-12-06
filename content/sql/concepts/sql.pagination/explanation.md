**Pagination** means showing a long result one page at a time, for example 3 orders per page. There are two ways to ask for "the next page", and interviewers want to know why one gets slow.

**OFFSET pagination** counts rows to skip:

```sql
SELECT id, amount
FROM orders
ORDER BY id
LIMIT 3 OFFSET 6;   -- page 3: skip 6 rows, keep 3
```

It reads well, but OFFSET does not jump. The database still finds the 6 skipped rows in order, steps over them and throws them away. Page 10,000 with 3 rows per page reads 30,000 rows to return 3, so every page is slower than the one before.

OFFSET also **drifts**. Say you read page 1 (orders 101, 102, 103) and then order 102 is deleted. Page 2 skips the first 3 rows of the *new* list (101, 103, 104), so order 104 is never shown. An insert does the opposite and shows a row twice.

**Keyset pagination** (also called seek pagination) remembers where the last page ended and asks for the rows *after* it:

```sql
SELECT id, amount
FROM orders
WHERE id > 103      -- the last id on the previous page
ORDER BY id
LIMIT 3;            -- 104, 105, 106
```

The primary key `id` has an **index**: a sorted lookup structure the database keeps so it can find a value without reading the whole table. The index jumps straight to the first id after 103 and reads only 3 rows. Page 10,000 costs the same as page 1, and deleted or inserted rows cannot shift the next page, because it starts from a key, not a count.

**What you need.** The sort key must be unique, otherwise rows that tie on the last value can be skipped. Sorting by date? Add `id` as a tiebreak and compare both:

```sql
WHERE (ordered_on, id) > (DATE '2026-02-11', 103)
ORDER BY ordered_on, id
LIMIT 3;
```

**What you give up.** Keyset gives "next page" and "previous page", not "jump to page 57", and the app must keep the last key. That is why infinite scroll and APIs use keyset, while small admin lists often keep OFFSET.

> "OFFSET reads and discards every skipped row, so deep pages are slow and rows shift when data changes. Keyset pagination remembers the last key and uses `WHERE key > last ORDER BY key LIMIT n`, so an index seeks straight there and every page costs the same. The trade-off is no jumping to an arbitrary page."
