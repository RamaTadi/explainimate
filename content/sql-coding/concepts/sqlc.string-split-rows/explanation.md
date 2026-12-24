**Problem.** Each post stores its tags in one text, separated by commas. Return one row for each tag.

| id | title | tags |
|---|---|---|
| 1 | Joins | basics, sql |
| 2 | Lists | python |
| 3 | Ranks | sql, ranking, basics |

Expected output:

| id | title | tag |
|---|---|---|
| 1 | Joins | basics |
| 1 | Joins | sql |
| 2 | Lists | python |
| 3 | Ranks | sql |
| 3 | Ranks | ranking |
| 3 | Ranks | basics |

**Solution**

```sql
SELECT p.id, p.title, TRIM(t.tag) AS tag
FROM posts p
CROSS JOIN LATERAL
  unnest(string_to_array(p.tags, ',')) AS t(tag);
```

**The idea.** Read line 4 from the inside out.

1. `string_to_array(p.tags, ',')` cuts the text at every comma. The result is an **array**: one value that holds a list.
2. `unnest(...)` turns the list into rows, one row per piece. `t(tag)` names this small table `t` and its column `tag`.
3. `LATERAL` lets the right side use `p.tags`, so the cutting is done again for each post. `CROSS JOIN` puts the post's id and title beside each of its pieces.

These functions are PostgreSQL style. Other databases have their own way, for example `STRING_SPLIT` in SQL Server, but the plan is the same: cut the text, then make one row per piece.

**Trap: spaces after the commas.** The pieces of `'basics, sql'` are `'basics'` and `' sql'`, with a space in front. A text with a space is a different text, so `GROUP BY` would count `' sql'` and `'sql'` separately, and `WHERE tag = 'sql'` would miss some posts. `TRIM` removes the spaces.

If you may change the design, store tags in their own table with one row per tag. Then no splitting is needed.

> I split the text into an array, unnest it with a lateral join to get one row per tag, and trim each piece so equal tags really match.
