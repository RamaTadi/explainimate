**Serving** is the last stage of the lifecycle: delivering a finished table to everyone who needs it, in the way each of them reads.

Why care: "How do analysts consume your pipeline's output?" is a common question, and the good answer is "it depends who is reading".

Take one final table, `customer_value`: one row per customer with their city and lifetime value (total money they have spent). Teams often call such finished, cleaned tables **gold** tables. Three very different readers want it.

**1. Dashboards (BI tools).** BI (business intelligence) tools draw charts by running SQL against the warehouse. They ask a few big questions that scan many rows:

```sql
SELECT city, SUM(lifetime_value) FROM customer_value GROUP BY city;
```

A warehouse is built for exactly this. Analysts can also query the table directly.

**2. Machine-learning jobs.** A training job reads the **whole table once**, in bulk, often as an export to files, to learn from every row.

**3. The app, through an API.** The app shows "your lifetime value" on each customer's screen. That is one row at a time, thousands of times a second, and each answer is needed in a few milliseconds. A warehouse is built for big scans, not floods of tiny lookups, so it gets slow and overloaded. The fix: after each refresh, the pipeline copies the table into a **fast lookup store** (a database that fetches one row by its key almost instantly), and an **API** (application programming interface, a service other programs call) answers the app from that copy.

**A reverse path.** Sometimes results go back into the business tools people already use, such as writing each customer's value into the support team's customer database, so agents see it without opening a dashboard.

**One table, many shapes of reading.** The same data is served three ways because readers differ in how many rows they read, how often and how fast they need the answer. Every served table also carries a promise: which columns it has and the time it is refreshed by, such as "updated by 6 a.m.", so consumers know what to expect.

> Serving delivers final tables in the way each consumer reads: dashboards query the warehouse with SQL, ML jobs read the table in bulk, and apps read a copy in a fast lookup store through an API, because warehouses are built for big scans, not many tiny lookups.
