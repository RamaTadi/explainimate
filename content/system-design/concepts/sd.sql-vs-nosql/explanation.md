"SQL or NoSQL?" is really a question about **how your data is shaped, how you will query it, and how big it will get**.

Why care: it is one of the most asked fresher design questions, and a good answer names trade-offs instead of saying "NoSQL scales better".

**SQL (relational) databases** store data in tables of rows and columns. Related data lives in separate tables, linked by keys, and a **join** combines them when you ask. The database enforces a **schema**: the set of columns, their types and rules. A row with a missing required column is rejected.

**NoSQL** ("not only SQL") is a family of databases that do not use joined tables: **key-value**, **document**, **wide-column** and **graph** stores. A document store, for example, keeps a customer and their orders together:

```js
{ "id": 1, "name": "Asha",
  "orders": [ { "id": 101, "amount": 30 }, { "id": 103, "amount": 8 } ] }
```

**The real differences.**

- **Reading a known thing.** "Customer 1 with their orders" is one lookup by key in a document store; SQL joins two tables.
- **Asking new questions.** "All orders over 20, from anyone" is one `WHERE` in SQL. In a document store it means looking inside every customer, unless you planned an index for it.
- **Schema.** NoSQL does **not** mean no schema. The data still has a shape; the **application** enforces it instead of the database, so documents can differ and old shapes must be handled in code.
- **Consistency.** SQL **transactions** change many rows all-or-nothing. Many NoSQL stores limit this to one item or key.
- **Scaling.** SQL usually grows by a bigger primary server plus copies for reads; splitting it across machines is manual work. Most NoSQL stores are built to **spread data across many machines** by key.

**How to choose.** Many relationships, questions you cannot predict, money or stock that must stay exact: SQL. Huge volume read by a known key, or item shapes that change often (sessions, carts, event logs, product catalogues): NoSQL. Many systems use both, and SQL is a safe default when unsure.

> SQL gives an enforced schema, joins, ad-hoc queries and transactions, and usually scales up. NoSQL shapes data for known access patterns, lets the app own the schema and spreads across many machines. I pick by relationships, query patterns, consistency needs and scale.
