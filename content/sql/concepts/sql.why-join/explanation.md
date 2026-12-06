A **join** combines rows from two tables by matching values, so one query can answer a question whose data is split across tables.

Why care: "why do we need joins?" and "why not keep everything in one table?" are among the first SQL interview questions.

**The data is split on purpose.** A relational database stores each fact once. The shop keeps customers in one table and orders in another:

```sql
-- customers: (1, Asha, Pune) (2, Ben, London) (3, Chen, Pune) (4, Dana, Austin)
-- orders:    (101, customer_id 1, 30.00) (102, 3, 12.50)
--            (103, 1, 8.00) (104, 2, 45.00)
```

An order does not contain the customer's name. It contains `customer_id`, the `id` of the customer who placed it. Order 104 says "customer 2", and customer 2 is Ben.

**Why not one big table?** If every order carried a copy of the name and city, Asha's details would be written twice. When she moves, both copies must change; miss one and the data disagrees with itself. Splitting the tables means her city is stored in exactly **one row**.

**The price: questions now need two tables.** "Show each order with the customer's name" needs the order amount from `orders` and the name from `customers`. A join lines them up:

```sql
SELECT o.id, c.name, o.amount
FROM orders AS o
JOIN customers AS c
  ON o.customer_id = c.id;
-- 101 | Asha | 30.00
-- 102 | Chen | 12.50
-- 103 | Asha |  8.00
-- 104 | Ben  | 45.00
```

`o` and `c` are table aliases, short names for the tables. The `ON` part is the **matching rule**: put an order next to the customer whose `id` equals the order's `customer_id`.

**What a join does not do.** It does not copy anything into the stored tables. It builds a **temporary result** each time the query runs, from whatever the tables hold right now. So if Asha's city changes in her one customer row, every joined result shows the new city at once.

The next lessons cover the kinds of join, which differ in what happens to rows that have no match (like Dana, who has no orders).

> "Relational tables store each fact once, so related data such as orders and customer names ends up in separate tables. A join recombines them at query time by matching key values, for example orders.customer_id = customers.id, producing a temporary result."
