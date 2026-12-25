A **trigger** is a rule stored on a table: "whenever *this* happens to the table, automatically run *that*". Nobody calls it. The database fires it by itself on an `INSERT`, `UPDATE` or `DELETE`.

Why care: "What is a trigger, and when would you use one?" is a common question, and a good answer includes when **not** to.

**Example: an audit log.** We want a row in `order_audit` for every new order, even if an application forgets to write it.

```sql
CREATE FUNCTION log_new_order()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO order_audit (order_id, action)
  VALUES (NEW.id, 'inserted');
  RETURN NEW;
END;
$$;

CREATE TRIGGER orders_audit
AFTER INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION log_new_order();
```

There are two parts. The **trigger function** is the work to do. It is written in PL/pgSQL, PostgreSQL's procedural language (SQL plus steps such as `BEGIN ... END`). Inside it, `NEW` is the row being inserted, so `NEW.id` is the new order's id. The **trigger** connects that function to an event: *after* each insert into `orders`, once **for each row**.

Now an application runs only:

```sql
INSERT INTO orders VALUES (105, 4, 60.00, '2026-03-01');
```

and `order_audit` gains the row `105 | inserted` on its own. Insert two orders in one statement and two audit rows appear. An `AFTER UPDATE` trigger works the same way, and there `OLD` holds the row as it was before the change.

**Same statement, same fate.** The trigger runs inside the statement that fired it. If the audit insert fails, the `INSERT` into `orders` fails too and nothing is saved. That is why triggers are trusted for audit trails: you cannot get the order without its log row.

**When to use one, and when not to.**
- Good fits: audit and history tables, keeping a derived value in sync, a rule that must hold no matter which application writes.
- Costs: the logic is **hidden**. Someone reading the application code never sees it, so surprises are common. It runs for every row, which slows bulk loads, and one trigger can fire another.

> A trigger is a function the database runs automatically when a chosen event, such as INSERT, UPDATE or DELETE, happens on a table. It runs inside the same statement, so it suits audit logs; I keep triggers few and small because their side effects are invisible from the application.
