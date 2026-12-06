The **N+1 query problem** is not a slow query. It is **too many** fast ones.

It happens in application code, the program that talks to the database. Every query is a **round trip**: the request travels to the database, waits its turn, runs, and the answer travels back. Even when the query itself is instant, each round trip has a fixed cost.

**The pattern.** We want every customer with their orders. A natural first version:

```python
customers = db.query("SELECT id, name FROM customers")
for c in customers:
    c.orders = db.query(
        "SELECT amount FROM orders WHERE customer_id = %s", c.id)
```

That is **1** query for the list, then **1 more per customer**. With N customers: **N + 1** queries. With our 4 customers it is 5 queries and nobody notices. With 1,000 customers it is 1,001 round trips; at about 1 ms each, one page load spends a full second just talking to the database.

It often hides inside an **ORM** (object-relational mapper: a library that turns rows into objects in your code). Writing `customer.orders` looks like reading a field, but the ORM quietly runs a query each time.

**The fix: ask once.** Let the database do the matching in a single query:

```sql
SELECT c.id, c.name, o.amount
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id;
```

(`LEFT JOIN` keeps customers with no orders.) One round trip, whatever N is. Alternatively, two queries: the customers, then all their orders at once with `WHERE customer_id IN (...)`. Most ORMs offer this as "eager loading".

**Why it slips through review.** Each query is fast, so a slow-query log never flags it. The signals are elsewhere:
- the **number of queries per request** grows with the data;
- the query log shows the **same query repeated** with different ids;
- a page is fast in testing (5 rows) and slow in production (5,000 rows).

**Judgment for interviews:** an experienced engineer looks at **how many** queries a request makes, not only how long each takes, and checks that the count stays constant as data grows.

> "N+1 is one query for a list plus one query per item: N+1 round trips. Each is fast but together they're slow. Fix it with a join or one batched IN query (eager loading), and catch it by counting queries per request."
