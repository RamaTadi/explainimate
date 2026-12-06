**Normalization** is the process of splitting one wide table into smaller, linked tables so that **every fact is stored exactly once**.

Why care: "What is normalization, and what are its advantages and disadvantages?" is one of the most common fresher database questions, and the answer shapes every schema you design.

Start with a table that tries to hold everything:

```sql
-- order_id | customer_id | name | city | items
--      101 |           1 | Asha | Pune | pen, ink
--      102 |           3 | Chen | Pune | pad
--      103 |           1 | Asha | Pune | pen
```

"Asha lives in Pune" is written twice, and one cell holds a whole list. That causes three problems, called **anomalies**:

- **Update anomaly:** Asha moves, and every one of her rows must change. Miss one and the data contradicts itself.
- **Insert anomaly:** you cannot record a new customer until they place an order.
- **Delete anomaly:** delete order 102 and you also lose the only record that Chen exists.

Normalization fixes this in stages called **normal forms**. Each stage is a rule, and each rule removes one kind of repetition:

1. **First normal form (1NF):** one value per cell. The list `pen, ink` becomes two rows, so the key becomes `order_id` plus `product`.
2. **Second normal form (2NF):** every column depends on the **whole** key. Customer details depend only on `order_id`, half the key, so they move to an `orders` table.
3. **Third normal form (3NF):** no column depends on another non-key column. `name` and `city` depend on `customer_id`, so they move to a `customers` table.

The result is three small tables: `customers(id, name, city)`, `orders(id, customer_id)` and `order_items(order_id, product)`. Each one is linked to the next by an id. Asha's city now sits in one row, so moving her is a one-row update. A customer can exist without orders, and deleting an order loses nothing else.

**The cost.** To see an order with its customer's city, a query must **join** the tables back together (joining is its own lesson). More tables means more joins, and more joins can mean slower reads. That is why read-heavy reporting tables are sometimes deliberately **denormalized**, while the tables a system writes to stay normalized.

> Normalization splits data into linked tables so each fact is stored once, step by step through 1NF, 2NF and 3NF. It prevents update, insert and delete anomalies and saves space; the price is more joins when you read.
