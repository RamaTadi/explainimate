**Problem.** Each row is one page view. `referrer_id` is the page the visitor clicked from. List every "from → to" pair of page titles once. Ignore pages that refer to themselves, such as a reload.

| visit_id | page_id | title | referrer_id |
|---|---|---|---|
| 1 | 10 | Home | NULL |
| 2 | 20 | Blog | 10 |
| 3 | 30 | Shop | 20 |
| 4 | 20 | Blog | 20 |
| 5 | 30 | Shop | 10 |
| 6 | 20 | Blog | 10 |

Expected output:

| from_page | to_page |
|---|---|
| Blog | Shop |
| Home | Blog |
| Home | Shop |

**Solution**

```sql
SELECT DISTINCT r.title AS from_page,
                v.title AS to_page
FROM visits v
JOIN visits r ON r.page_id = v.referrer_id
WHERE v.page_id <> v.referrer_id
ORDER BY from_page, to_page;
```

**The idea.** The row has the referrer's id but not its title. The title is in another row of the **same table**, so we join the table to itself: `v` is the visited page and `r` is the referring page. `WHERE` removes visit 4, where both ids are 20. Visit 1 has no referrer: NULL equals nothing, so the join drops it.

**Trap: the join multiplies rows.** `page_id` is not unique here, because Blog was viewed three times. Visit 3 came from Blog, so it matches all three Blog rows and appears three times. In total the join returns 6 rows for 3 real pairs. `DISTINCT` removes the copies.

If the interviewer only wants ids, you need no join at all: `SELECT DISTINCT referrer_id, page_id FROM visits WHERE page_id <> referrer_id`.

> I self-join visits so one copy is the visited page and the other is the referrer, exclude rows where both are the same page, and use DISTINCT because a page can have many visits.
