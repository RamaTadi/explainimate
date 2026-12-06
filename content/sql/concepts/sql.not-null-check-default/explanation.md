`NOT NULL`, `CHECK` and `DEFAULT` are rules you attach to columns when you create a table. A rule that rejects bad data is called a **constraint**: the database checks it on every insert and update, and refuses any row that breaks it.

Why care: "list the SQL constraints" is a common first interview question, and these rules keep bad data out without any application code.

```sql
CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  amount      NUMERIC(10,2) CHECK (amount > 0),
  ordered_on  DATE DEFAULT CURRENT_DATE
);
```

**NOT NULL: a value is required.** An order must belong to a customer:

```sql
INSERT INTO orders (id, customer_id, amount) VALUES (105, NULL, 20.00);
-- ERROR: null value in column "customer_id" of relation "orders" violates not-null constraint
```

**CHECK: the value must pass a test.** The condition is written once in the table and checked for every row:

```sql
INSERT INTO orders (id, customer_id, amount) VALUES (105, 2, -5.00);
-- ERROR: new row for relation "orders" violates check constraint "orders_amount_check"
```

**DEFAULT: a value used when you leave the column out.** It is not a guard but a filler. `CURRENT_DATE` means today's date:

```sql
INSERT INTO orders (id, customer_id, amount) VALUES (105, 2, 20.00);
-- stored: 105 | 2 | 20.00 | today's date
```

**Two traps with NULL.**
- A CHECK rejects a row only when its condition is **false**. With a NULL amount, `amount > 0` is unknown, not false, so the row **passes**. Add `NOT NULL` too if a value is required.
- DEFAULT fills only a column you **leave out**. Writing `NULL` on purpose stores NULL.

When any rule fails, the whole statement fails with an error and no row is stored. That is the point: the rules live in the database, so every app, script and person writing to the table obeys them.

The full set of constraints is NOT NULL, CHECK, UNIQUE, PRIMARY KEY and FOREIGN KEY; DEFAULT is usually listed alongside them.

> "NOT NULL rejects missing values, CHECK rejects rows whose condition is false, and DEFAULT supplies a value when the insert omits the column. A CHECK lets NULL through, so pair it with NOT NULL when a value is required."
