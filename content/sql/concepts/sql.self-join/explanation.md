A **self join** joins a table **to itself**. You list the same table twice with two different aliases, so each copy can play a different role.

Why care: "what is a self join?" and "find employees who earn more than their manager" are classic interview questions.

**The setup.** Each employee's manager is also an employee, so the shop stores it in the same table. `manager_id` holds the `id` of that person's manager:

```sql
-- employees(id, name, salary, manager_id)
-- 1 Ana  9000 NULL   <- the boss, no manager
-- 2 Ben  6000 1      <- managed by Ana
-- 3 Cy   4000 2      <- managed by Ben
-- 4 Di   6500 2
-- 5 Eve  5000 1
```

"Show each employee next to their manager's name" needs **two rows** of this table side by side: the employee's row and the manager's row.

**Two aliases, two roles.** Aliases are short temporary names for a table. Here they let you treat one table as if it were two:

```sql
SELECT e.name AS employee,
       m.name AS manager
FROM employees AS e
JOIN employees AS m
  ON e.manager_id = m.id;
-- Ben | Ana
-- Cy  | Ben
-- Di  | Ben
-- Eve | Ana
```

Read `e` as "the employee" and `m` as "the manager". The join works exactly like any inner join: for each `e` row, find the `m` row whose `id` equals `e.manager_id`. Nothing is copied; both aliases read the same stored rows. Without aliases, `name` would be ambiguous, because the database could not tell which copy you mean.

**Ana is missing.** Her `manager_id` is NULL, which matches no `id`, so the inner join drops her. Use `LEFT JOIN` to keep her with a NULL manager.

**Comparing rows.** Once both people sit in one result row, you can compare them:

```sql
... WHERE e.salary > m.salary;   -- Di | Ben  (6500 > 6000)
```

The same pattern answers other "compare rows of one table" questions: employees in the same department as someone, or pairs of customers in the same city.

> "A self join joins a table to itself using two aliases, so the same table plays two roles, like employee and manager via e.manager_id = m.id. It's how you compare rows within one table, e.g. employees earning more than their manager."
