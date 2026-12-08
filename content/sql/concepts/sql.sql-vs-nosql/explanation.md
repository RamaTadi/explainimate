"NoSQL" ("not only SQL") is a family of databases that do not store data as joined tables. The most common kind is the **document store**, which keeps each item as one nested document, like JSON. Comparing it with a **relational** (SQL) database shows the real trade-off.

**The same data, two ways.** Relational: `customers` and `orders` are separate tables, and `orders.customer_id` points at the customer. Each fact is stored once and a `JOIN` combines them when you ask.

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
WHERE c.id = 1;
-- Asha | 101 | 30.00
-- Asha | 103 |  8.00
```

Document: everything about Asha lives in one document.

```js
{ "id": 1, "name": "Asha", "city": "Pune",
  "orders": [ { "id": 101, "amount": 30.00 },
              { "id": 103, "amount": 8.00 } ] }
```

**What each does easily.**

- Document: "give me customer 1 with their orders" is **one read by key**, no join. Documents can differ in shape without changing a schema. Spreading documents across many servers by key is natural.
- Relational: **any question**, including ones nobody planned. "All orders over 20, from any customer" is one `WHERE amount > 20`. Keys and constraints keep data consistent, and transactions can change many rows together.

**What each struggles with.**

- Document: questions that cut **across** documents. "Orders over 20" means looking inside every customer's document, unless you add extra indexes or copies. Shared data (a product name in every order) is often duplicated and must be kept in sync.
- Relational: joins cost work on huge reads, and spreading one database over many servers (sharding) is hard.

**Judgment.** Choose by **access pattern**. Related business data that needs integrity and unpredictable questions: start relational. Mostly "read or write one whole item by its key", varied shapes, or massive scale on a simple pattern: a document or key-value store fits. Many systems use both, and PostgreSQL can also store JSON documents in a column.

> "SQL stores rows in fixed tables and joins them, so it answers any question with strong integrity. A document store keeps one item's data together, so reads by key are one fetch and scale out easily, but cross-document questions and joins are harder. Choose by access pattern."
