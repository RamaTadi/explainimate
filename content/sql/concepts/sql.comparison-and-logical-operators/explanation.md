A WHERE condition is built from **comparison operators**, which give true or false, joined by the **logical operators** NOT, AND and OR. When you mix them, SQL has a fixed order: **AND is worked out before OR**.

Why care: the AND/OR mix-up returns wrong rows with no error. It is one of the most common SQL interview traps.

**Comparison operators**

| operator | meaning |
|---|---|
| `=` | equal |
| `<>` | not equal (most databases also accept `!=`) |
| `<` `>` | less than, greater than |
| `<=` `>=` | at most, at least |

**The trap.** You want Sales or IT staff who earn more than 60000:

```sql
SELECT name FROM employees
WHERE dept = 'Sales' OR dept = 'IT' AND salary > 60000;
-- Asha (Sales, 52000), Ben (IT, 61000),
-- Chen (Sales, 45000), Eli (IT, 70000)
```

Asha and Chen earn less than 60000, yet they are in the result. Just as `×` comes before `+` in arithmetic, SQL groups AND first, so the query really means:

```sql
dept = 'Sales' OR (dept = 'IT' AND salary > 60000)
```

Any Sales row passes on its own, whatever the salary.

**The fix: parentheses.** They override the default order:

```sql
WHERE (dept = 'Sales' OR dept = 'IT') AND salary > 60000;
-- Ben, Eli
```

Now the OR is worked out first, and the salary test applies to everyone.

**The full order.** Comparisons such as `=` and `>` come first. Then **NOT**, then **AND**, then **OR**. You do not need to memorise more than that. The safe habit is simple: whenever a condition mixes AND and OR, write the parentheses, even if they are not strictly needed. The next reader, often you, will not have to guess.

> "AND binds tighter than OR, so `a OR b AND c` means `a OR (b AND c)`. That silently returns extra rows, so I always parenthesise when mixing AND and OR. `<>` and `!=` both mean not equal; `<>` is the standard spelling."
