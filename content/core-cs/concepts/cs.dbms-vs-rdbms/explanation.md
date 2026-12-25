A **DBMS** (database management system) is any software that stores data and lets programs read and change it safely. An **RDBMS** (relational DBMS) is one particular kind: it stores data as **tables** and lets the tables refer to each other through **keys**. Every RDBMS is a DBMS; not every DBMS is relational.

Why care: "DBMS vs RDBMS?" is a common fresher question. A good answer says what *relational* adds, not just "RDBMS has tables".

**A DBMS that stores plain records.** Picture a simple store that keeps each customer as one self-contained record, looked up by a key:

```
cust:1 → { name: "Asha", city: "Pune", orders: [ {total: 40}, {total: 15} ] }
```

It is fast and easy to fetch one customer. But the store does not understand what is inside the record. If a program writes an order for a customer who does not exist, nothing stops it.

**What relational adds.**

- **Tables (relations).** Data lives in tables of rows and columns: a `customers` table and an `orders` table.
- **Keys.** Each row has a **primary key** that identifies it (`customers.id`). A **foreign key** in another table points at it (`orders.customer_id`).
- **Constraints enforced by the database.** Insert an order with `customer_id = 9` when no customer 9 exists, and the RDBMS **rejects** it. Rules like "unique", "not empty" and "must reference a real row" are checked for every program, every time.
- **SQL and joins.** One query language combines tables on their keys, for example every customer's name next to their order totals, without storing names twice.
- **Transactions** with all-or-nothing changes, which most RDBMSs provide as standard.

**Database types you should be able to name:**

- **Relational**: tables, keys, SQL. PostgreSQL, MySQL. Default for business data.
- **Key-value**: a key maps to a value, nothing more. Redis. Caches, sessions.
- **Document**: self-contained records, usually JSON-like. MongoDB. Data read as one whole object.
- **Wide-column**: rows with flexible columns spread over many machines. Cassandra. Huge write volumes.
- **Graph**: nodes and the links between them. Neo4j. Friends-of-friends style questions.

The non-relational kinds are often called **NoSQL**. They trade some of the checks and joins for flexibility or scale.

> A DBMS is any software that manages data; an RDBMS stores it in related tables, links them with primary and foreign keys, enforces constraints, and is queried with SQL using joins. Other types (key-value, document, wide-column, graph) organise data differently for speed, flexibility or scale.
