A **key** is a column, or a set of columns, whose values pick out exactly one row. Most tables have several possible keys, and these four words name them.

Why care: "candidate key vs primary key?" and "what is a composite key?" are standard fresher questions, and the same ideas drive normalization later.

```sql
-- customers
-- id | name | email          | city
-- 1  | Asha | asha@mail.com  | Pune
-- 2  | Ben  | ben@mail.com   | London
-- 3  | Chen | chen@mail.com  | Pune
-- 4  | Dana | dana@mail.com  | Austin
```

First, a rule: a key must hold for **every row the table could ever contain**, not just today's rows. City already repeats. Name happens not to, but a second Asha could sign up tomorrow, so name is not a key. Id and email are unique by design.

**Super key**: any set of columns whose values never repeat. `{id}`, `{email}`, `{id, name}` and `{email, city}` are all super keys: once a set contains id or email, it cannot repeat.

**Candidate key**: a **minimal** super key, meaning you cannot remove any column and keep it unique. `{id}` and `{email}` are candidates. `{id, name}` is not: drop name and `{id}` is still unique, so name was extra.

**Primary key**: the one candidate you **choose** as the row's main identity, here `id`. **Alternate key**: every other candidate, here `email`. You enforce it with `UNIQUE` (plus `NOT NULL`), so the database still guarantees it.

**Composite key**: a key made of **more than one column**. In an order's line items, neither column is unique alone, but the pair is:

```sql
CREATE TABLE order_items (
  order_id   INTEGER,
  product_id INTEGER,
  quantity   INTEGER,
  PRIMARY KEY (order_id, product_id)
);
-- (101, 7) and (101, 9) are fine; a second (101, 7) is rejected
```

So the sets nest: every primary key is a candidate key, and every candidate key is a super key.

> "A super key is any column set that uniquely identifies a row; a candidate key is a minimal one. The primary key is the candidate we pick, the others are alternate keys enforced with UNIQUE, and a composite key uses several columns."
