An **operational database** is the database an application runs on: it stores the current orders, users and stock, and it serves the app all day. A **data warehouse** is a separate copy of company data, built for analysis. Both speak SQL, but they are built for opposite jobs.

Why care: "Why not just run analytics on the production database?" is a classic interview question. The answer is about workloads, not about SQL.

**Two different jobs.**

```sql
-- the app, thousands of times a second
INSERT INTO orders VALUES (90412, 7, 12.50);
SELECT * FROM orders WHERE id = 90412;

-- the analyst, a few times a day
SELECT SUM(amount) FROM orders
WHERE order_date >= '2024-01-01';   -- reads millions of rows
```

The app's queries each touch **one row** and must finish in milliseconds. The analyst's query touches **every row** for three years and may run for minutes.

**What goes wrong on one database.** Run that report on the app database and it must read every order. That big scan competes with checkouts for the same CPU, memory and disk. Checkouts that took milliseconds start to wait, and real customers see a slow or failing app. This is the main reason analytics moves out.

**How each is built for its job.**
- The operational database keeps each row together and uses **indexes** (lookup structures) to jump straight to one row. Great for "get order 90412", wasteful for "total every amount".
- The warehouse usually stores **each column together**, so a total of `amount` reads only that column. It can also split one big scan across many machines. It keeps history from many sources, loaded on a schedule.

**The fix.** A pipeline copies data from the app database into the warehouse, say every hour. Reports run on the warehouse; the app is untouched. The trade-off is **freshness**: the warehouse is behind the app by the time between loads.

> An operational database serves the application: many tiny reads and writes on current data. A warehouse is a separate copy built for big scans over history from many sources. Heavy reports go to the warehouse so they never compete with the app.
