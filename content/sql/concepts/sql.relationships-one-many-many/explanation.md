A **relationship** says how rows in one table connect to rows in another. Its **cardinality** says how many on each side: one-to-one (1:1), one-to-many (1:N) or many-to-many (M:N). Each kind is stored in a different way.

Why care: "how do you model a many-to-many relationship?" is one of the most asked schema-design questions.

**One-to-many (1:N)**, the most common. One customer places many orders; each order belongs to one customer. Store a **foreign key**, a column holding the other table's key, on the **many** side:

```sql
CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers (id),
  amount      NUMERIC(10,2)
);
```

Each order names its one customer. A customer needs no list of orders; you find them with `WHERE customer_id = 1`.

**One-to-one (1:1).** Each customer has at most one loyalty card, and each card belongs to one customer. It is a one-to-many with a limit: make the foreign key `UNIQUE`, so no customer appears on two cards.

```sql
CREATE TABLE loyalty_cards (
  card_no     TEXT PRIMARY KEY,
  customer_id INTEGER UNIQUE REFERENCES customers (id)
);
```

**Many-to-many (M:N).** An order contains many products, and a product appears in many orders. A cell holds one value, so `orders.product_id` could record only one product, and `products.order_id` only one order. Neither works.

The fix is a **junction table** (also called a link or bridge table) with one row per pair:

```sql
CREATE TABLE order_items (
  order_id   INTEGER REFERENCES orders (id),
  product_id INTEGER REFERENCES products (id),
  quantity   INTEGER,
  PRIMARY KEY (order_id, product_id)
);
-- (101, 7) (101, 9) (102, 7)
```

The junction table turns one many-to-many into **two one-to-many** relationships: an order has many order_items, and a product has many order_items. It is also the natural home for facts about the pair, such as the quantity.

Diagrams draw this with **crow's-foot** marks: a single bar means "one" and a three-pronged foot means "many".

> "One-to-many puts the foreign key on the many side. One-to-one is a foreign key with UNIQUE. Many-to-many needs a junction table of key pairs, which splits it into two one-to-many relationships."
