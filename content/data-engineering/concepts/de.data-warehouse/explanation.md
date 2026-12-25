A **data warehouse** is a central database built for analysis. Pipelines fill it with cleaned, combined copies of data from all of a company's systems, so analysts have one trusted place to ask questions.

Why care: "What is a data warehouse?" is one of the first questions in any data engineering interview, and most pipelines you build will end in one.

**The problem.** Each application keeps its own database, built for its own job. The shop database stores orders, the customer system stores addresses, the payment provider stores payments. They disagree on details: one writes customer 7 as `C-7`, another as `007`; one writes dates as `03/12/26`, another as `2026-12-03`. And the shop may delete old orders to stay fast.

**How a warehouse fixes it.** A **pipeline** (a program that moves data from one place to another) runs on a schedule, for example every night. It extracts a copy from each source, cleans it (one id per customer, one date format), combines it and loads it into warehouse tables. Then one query can use all of it:

```sql
SELECT c.city, SUM(o.amount) AS revenue
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
GROUP BY c.city;
```

Orders came from the shop and cities from the customer system; only the warehouse holds both.

**Four properties** make a warehouse different from the databases it copies:
- **Integrated**: many sources, made consistent.
- **Historical**: it keeps years of data, even after a source deletes or overwrites rows.
- **Organised by subject**: tables like orders and customers, not one per app screen.
- **Read-optimised**: built for big scans and totals over millions of rows, not for many tiny writes.

Because analysts run their heavy reports here, the live applications are never slowed down.

**Data marts.** A large warehouse can hold hundreds of tables. A **data mart** is a smaller slice for one team or subject, such as a sales mart or a finance mart, holding only the tables that team needs.

> A data warehouse is a central analytical database that pipelines load, on a schedule, with cleaned and combined data from many sources. It is integrated, historical, organised by subject and optimised for reading; a data mart is one team's slice of it.
