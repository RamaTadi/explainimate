A **unique index** is an index that refuses a second entry with the same key. It is the tool the database uses to enforce a UNIQUE constraint or a primary key: the constraint is the rule, the unique index is how the rule is checked.

Why care: "how does the database enforce UNIQUE?" is a common interview question, and multi-column unique keys are how you model rules like "one review per customer per product".

```sql
CREATE TABLE reviews (
  customer_id INTEGER,
  product_id  INTEGER,
  stars       INTEGER,
  UNIQUE (customer_id, product_id)
);
-- rows: (1, 10, 5) · (1, 11, 4) · (2, 10, 3)

INSERT INTO reviews VALUES (2, 11, 3);  -- accepted
INSERT INTO reviews VALUES (1, 10, 2);
-- ERROR:  duplicate key value violates unique constraint "reviews_customer_id_product_id_key"
-- DETAIL:  Key (customer_id, product_id)=(1, 10) already exists.
```

**How it works.** For the UNIQUE rule, PostgreSQL builds a B-tree index sorted by the pair `(customer_id, product_id)`. On every insert or update, the database searches that index for the new pair. The search walks down the tree in a few steps, just like a normal lookup, so it stays fast even with millions of rows; without an index it would have to read every row. If the pair is already there, the statement fails and nothing changes. If not, the row is stored and the pair is added to the index in its sorted place.

**Only the combination is unique.** Customer 2 already has a review and product 11 already has one, but the pair (2, 11) is new, so it is accepted. A multi-column unique key (also called a composite unique key) says "this combination may appear once", not "each column is unique".

**Constraint or index?** `UNIQUE (a, b)` in the table and `CREATE UNIQUE INDEX ... ON reviews (a, b)` give the same unique index. Prefer the constraint when it is a business rule, so it is documented in the table definition.

**NULL is never a duplicate.** NULL means "unknown", and one unknown is never equal to another, so `(3, NULL)` can be inserted twice. Add `NOT NULL` to the columns if every pair must be complete.

A bonus: the index also speeds up queries that search by those columns, for example all reviews by customer 1.

> "UNIQUE is enforced by a unique index: each insert looks its key up in the sorted index and is rejected if it is already there. A multi-column unique key makes the combination unique, so each column alone may repeat, and NULLs never count as duplicates."
