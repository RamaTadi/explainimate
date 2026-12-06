A **primary key** is the column whose value **identifies exactly one row**. Give the database an id and it can point to one customer, never two and never none.

Why care: "What is a primary key?" and "Can a primary key be NULL?" are among the first database questions in any interview. Keys are also what lets one table point at another.

```sql
CREATE TABLE customers (
  id   INTEGER PRIMARY KEY,
  name VARCHAR(50),
  city VARCHAR(50)
);
```

**Why names are not enough.** Two different customers can both be called Chen and both live in Pune. Their names and cities are equal, but they are different people. Their ids, say 3 and 5, tell them apart.

**The two rules.** Declaring `PRIMARY KEY` makes the database check every insert and update:
1. **Unique**: no two rows may have the same key.
2. **Not NULL**: every row must have a key. NULL means "unknown", and an unknown value cannot identify anything.

Break either rule and the change is rejected; nothing is stored:

```sql
INSERT INTO customers (id, name, city) VALUES (2, 'Eli', 'Delhi');
-- ERROR: duplicate key value violates unique constraint "customers_pkey"
-- DETAIL: Key (id)=(2) already exists.

INSERT INTO customers (id, name, city) VALUES (NULL, 'Eli', 'Delhi');
-- ERROR: null value in column "id" of relation "customers"
--        violates not-null constraint
```

A rule like this, which the database enforces on every change, is called a **constraint**. `customers_pkey` is the name PostgreSQL gave this one.

**One per table.** A table can have only one primary key. It may be made of several columns together, for example `(order_id, product_id)`, which is called a composite key. Then each **combination** must be unique, while each column alone may repeat.

**What it is for.** Other tables refer to a row by its key: an order stores `customer_id = 3` to mean exactly one customer. That reference, a foreign key, is the next lesson. In practice most tables use a simple number id that the database generates, so it never has to change.

> A primary key is the column or columns that identify exactly one row. The database enforces that it is unique and never NULL, so duplicates and missing keys are rejected. A table has one primary key, and other tables reference rows through it.
