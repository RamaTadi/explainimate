A **UNIQUE constraint** is a rule on a column: no two rows may hold the same value there. A **constraint** is a rule the database checks every time a row is inserted or changed. If the change breaks the rule, the database refuses it.

Why care: "primary key vs unique key?" is a classic interview question, and UNIQUE is how you stop two accounts sharing one email address.

```sql
CREATE TABLE customers (
  id    INTEGER PRIMARY KEY,
  name  TEXT,
  email TEXT UNIQUE
);
-- rows: 1 Asha asha@mail.com · 2 Ben ben@mail.com · 3 Chen NULL

INSERT INTO customers VALUES (4, 'Dana', 'asha@mail.com');
-- ERROR: duplicate key value violates unique constraint "customers_email_key"
```

Dana's row is never stored. The check also runs on `UPDATE`: changing Ben's email to `asha@mail.com` fails the same way.

**What about NULL?** NULL means "unknown". One unknown is never equal to another, so two NULLs do not count as duplicates. In PostgreSQL this insert works, even though Chen's email is already NULL:

```sql
INSERT INTO customers VALUES (4, 'Dana', NULL);   -- accepted
```

So a UNIQUE column may hold **many NULLs**. If a value is required, add `NOT NULL` as a second rule.

**How it works.** For every new or changed value, the database looks for the same value in the column. A match means a duplicate, so the statement fails with an error and nothing changes. To make that lookup fast, PostgreSQL keeps a sorted list of the column's values (an **index**), built automatically with the constraint.

**UNIQUE vs primary key.** A primary key is the row's main identity: it is UNIQUE **and** NOT NULL, and a table has only one. UNIQUE is for any other column that must not repeat, such as an email or a phone number, and a table can have as many as it needs.

You can also make a pair of columns unique together, such as `UNIQUE (customer_id, product_id)`. Then each combination may appear only once, while each column alone may repeat.

> "UNIQUE stops two rows from holding the same value in a column; the database rejects the duplicate insert or update. Unlike a primary key, a table can have several UNIQUE columns and they allow NULLs, since NULLs are never equal."
