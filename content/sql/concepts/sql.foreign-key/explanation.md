A **foreign key** is a column that points at a row in another table by storing that row's key. `orders.customer_id = 3` means "this order belongs to customer 3". Declaring it a foreign key makes the database **guarantee that customer 3 exists**.

Why care: "What is a foreign key?" and "Primary key vs foreign key?" are core fresher questions, and foreign keys are what keep related tables from drifting apart.

```sql
CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers (id),
  amount      NUMERIC(10,2)
);
```

**What REFERENCES does.** `customers` is the **parent** table and `orders` the **child**. From now on, every `customer_id` stored in `orders` must match an existing `customers.id`. This promise is called **referential integrity**: every reference leads to a real row. A child row pointing at a missing parent is called an orphan, and the foreign key makes orphans impossible.

**The database checks every change:**

```sql
INSERT INTO orders VALUES (105, 4, 19.99);   -- customer 4 exists: stored
INSERT INTO orders VALUES (106, 9, 5.00);
-- ERROR: insert or update on table "orders" violates foreign key
--        constraint "orders_customer_id_fkey"
-- DETAIL: Key (customer_id)=(9) is not present in table "customers".
```

It also protects the other direction. `DELETE FROM customers WHERE id = 3;` is blocked while order 102 still points at Chen, because removing Chen would leave an orphan. The next lesson shows how to choose what happens instead.

**Primary key vs foreign key.**
- A primary key identifies rows in **its own** table: unique, never NULL.
- A foreign key refers to a key in **another** table. Its values **may repeat**: customer 1 has orders 101 and 103, so `1` appears twice. It may also be NULL, meaning "no customer", unless you add `NOT NULL`.

The referenced column must be a primary key or another column the database knows is unique; otherwise "the matching row" would not be one row.

> A foreign key is a column whose values must match a primary key in another table. The database enforces referential integrity: it rejects inserts that point at a missing parent and blocks deleting a parent that is still referenced. Unlike a primary key, its values can repeat.
