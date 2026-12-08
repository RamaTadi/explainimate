A **data warehouse** is a separate database built for analysis (the OLAP side). It collects copies of data from many systems, cleans and combines them, keeps the history, and lets anyone in the company query it with SQL.

Why care: "What is a data warehouse, and how is it different from a database?" is a classic interview question, and almost every analytics job runs its SQL against one.

**The problem it solves.** A company's data is scattered. Orders live in the shop database, customer details in the customer system, payments in the payment provider, clicks in website logs. Each system serves one application and keeps only what it needs right now. A question like "which city brings the most revenue?" needs orders *and* customers, from two different systems.

**The warehouse brings them together.** On a schedule, a pipeline copies data out of each source, cleans it (one id per customer, one date format) and loads it into the warehouse. There, one query sees everything:

```sql
SELECT c.city, SUM(o.amount) AS revenue
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
GROUP BY c.city;
-- Pune 50.50 | London 45.00
```

So a warehouse **is** a database, but a different kind from the shop's: it is **integrated** (many sources), **historical** (old rows are kept, not overwritten) and **read-optimized**. Analysts query it instead of the live systems, so reports never slow down checkouts.

**A data mart** is a smaller slice of the warehouse for one team or subject: a sales mart, a finance mart. It holds only the tables that team needs, so it is simpler to use.

**A data lake** is cheap storage for **raw files of any kind**: JSON, CSV, logs, images, kept exactly as they arrived. Nothing is cleaned or modelled on the way in; structure is applied only when someone reads the files. That makes the lake good for keeping everything cheaply, and the warehouse good for trusted, ready-to-query tables. Many companies land raw data in the lake first, then load the useful, cleaned parts into the warehouse.

> A data warehouse is a separate analytical database that combines cleaned data from many source systems, keeps history and is optimized for reading. A data mart is one team's slice of it; a data lake stores raw files of any format, structured only when read.
