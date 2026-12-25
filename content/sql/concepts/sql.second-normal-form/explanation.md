**Second normal form (2NF)** is the next step of normalization after 1NF. A table is in 2NF when it is in 1NF and **every non-key column depends on the whole key**, not on just part of it.

Why care: "what is 2NF?" follows "what is 1NF?" in almost every database interview, and the problem it removes is a common source of repeated data.

**Depends on** has a precise meaning: column B depends on column A if knowing A tells you exactly one value of B. Knowing a product id tells you the product's name.

The rule only matters when the key has **several columns**, a composite key. Take order lines, keyed by `(order_id, product_id)`:

```sql
-- order_items, key (order_id, product_id)
-- order_id | product_id | quantity | product_name
-- 101      | 7          | 1        | Pen
-- 101      | 9          | 2        | Notebook
-- 102      | 7          | 1        | Pen
```

- `quantity` needs **both** parts: how many of product 7 were in order 101. It depends on the whole key. Fine.
- `product_name` needs only `product_id`. Product 7 is a Pen in every order. It depends on **part** of the key: a **partial dependency**.

**Why it hurts.** A partial dependency repeats data. "Product 7 is called Pen" is stored on every order line that contains product 7. Rename the product and many rows must change; miss one and they disagree. A product nobody has ordered yet has nowhere to store its name. These are the anomalies normalization exists to remove.

**The fix.** Move the column, together with the part of the key it depends on, into its own table:

```sql
CREATE TABLE products (
  product_id   INTEGER PRIMARY KEY,
  product_name TEXT
);
CREATE TABLE order_items (
  order_id   INTEGER,
  product_id INTEGER REFERENCES products (product_id),
  quantity   INTEGER,
  PRIMARY KEY (order_id, product_id)
);
```

Now the name is stored once, and every order line refers to it by `product_id`.

**A shortcut:** if a table's key is a **single column**, nothing can depend on part of it. So a 1NF table with a single-column key is already in 2NF.

> "2NF means the table is in 1NF and every non-key column depends on the whole key. A column that depends on only part of a composite key is a partial dependency; it causes repetition, so it moves to its own table."
