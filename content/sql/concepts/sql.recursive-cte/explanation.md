A **recursive CTE** is a CTE that refers to itself. It builds its result in rounds, one level of a hierarchy at a time, until a round finds nothing new.

Why care: org charts, category trees and "who replied to whom" threads are stored as rows that point at their parent. A normal query cannot know how many levels to follow. `WITH RECURSIVE` follows them all, and "walk an org chart in SQL" is a classic interview task.

Each employee row stores `manager_id`, the id of their boss. Di is the top boss (`manager_id` is NULL). Ana and Ben report to Di, Cy and Fay to Ana, and Eve to Cy.

```sql
WITH RECURSIVE org AS (
  SELECT id, name, 1 AS level
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, org.level + 1
  FROM employees AS e
  JOIN org ON e.manager_id = org.id
)
SELECT name, level
FROM org;
-- Di 1 | Ana 2 | Ben 2 | Cy 3 | Fay 3 | Eve 4
```

It has two parts, joined by `UNION ALL` (which stacks the rows of two queries):

- The **anchor** runs once and gives the starting rows: the boss, Di, at level 1.
- The **recursive part** uses `org`, the CTE's own name. It joins employees to the rows found in the **previous round**, so it finds their direct reports, one level deeper.

**How it runs.**

1. Anchor: Di, level 1.
2. Round 1: who has `manager_id` = Di's id? Ana and Ben, level 2.
3. Round 2: who reports to Ana or Ben? Cy and Fay, level 3.
4. Round 3: who reports to Cy or Fay? Eve, level 4.
5. Round 4: who reports to Eve? Nobody. A round with **no new rows stops** the recursion.

All rounds stacked together form the result. The same query works for 4 levels or 40.

Each round must eventually find nothing. If the data had a loop, such as two people listed as each other's manager, the rounds would never end, so real queries often add a depth limit like `WHERE org.level < 20`.

> A recursive CTE has an anchor query for the starting rows and a recursive part that joins the table to the previous round's rows. It repeats until a round returns no rows, which lets SQL walk hierarchies of any depth.
