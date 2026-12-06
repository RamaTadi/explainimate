An **entity-relationship (ER) diagram** is a picture of a database design, drawn before you write any SQL. It shows what you store and how the pieces connect, so you can check the design with other people while it is still cheap to change.

Why care: "what is an ER diagram, and how do you turn one into tables?" is a common fresher question, and design interviews often start with "sketch the data model".

**Start from a story.** "Customers place orders. Each order contains one or more products."

**Entities** are the things you store facts about. They are usually the nouns: customer, order, product. Each is drawn as a box.

**Attributes** are the facts about an entity, listed inside its box: a customer has an id, a name and a city. The attribute that identifies each one, its key, is marked, often with **PK** (primary key).

**Relationships** are usually the verbs: a customer *places* orders, an order *contains* products. Each is a line between two boxes with **cardinality** marks at both ends, saying how many: in the common crow's-foot style, a bar means one and a three-pronged foot means many.

```text
customers ||---places---<  orders  >---contains---<  products
  (one customer, many orders)   (many orders, many products)
```

**Turning the diagram into tables** follows fixed rules:

1. Each entity becomes a **table**; each attribute becomes a **column**; the key becomes the **primary key**.
2. A one-to-many relationship becomes a **foreign key on the many side**: `orders.customer_id`.
3. A many-to-many relationship becomes a **junction table** of key pairs: `order_items(order_id, product_id)`.

So this diagram with three entities becomes **four tables**: customers, orders, products and order_items.

```sql
CREATE TABLE customers   (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders      (id INTEGER PRIMARY KEY,
                          customer_id INTEGER REFERENCES customers (id),
                          amount NUMERIC(10,2));
CREATE TABLE products    (id INTEGER PRIMARY KEY, name TEXT, price NUMERIC(10,2));
CREATE TABLE order_items (order_id   INTEGER REFERENCES orders (id),
                          product_id INTEGER REFERENCES products (id),
                          PRIMARY KEY (order_id, product_id));
```

> "An ER diagram shows entities as boxes, their attributes, and relationships as lines with cardinality. Entities become tables, attributes become columns, one-to-many becomes a foreign key on the many side, and many-to-many becomes a junction table."
