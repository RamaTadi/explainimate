DynamoDB has two ways to read many items. A **Query** jumps to one partition key and reads only its items. A **Scan** walks through **every item in the table**.

**Why care:** a Scan in a hot code path is a classic DynamoDB mistake. It works on a small test table, then gets slow and expensive as the table grows.

**Example** on an `orders` table (partition key `customer_id`, sort key `order_date`):

```python
from boto3.dynamodb.conditions import Key, Attr

# Query: one partition key, optional sort key condition
table.query(KeyConditionExpression=
    Key("customer_id").eq("c42") & Key("order_date").begins_with("2026-12"))

# Scan: no key, so every item is read
table.scan(FilterExpression=Attr("total").gt(50))
```

**How a Query works.** You must give **one partition key value**. DynamoDB hashes it, goes straight to the partition that holds it, and reads only those items. A sort key condition (equal, before, after, between, begins with) narrows it to one sorted slice. The work grows with the size of the **result**, not the table.

**How a Scan works.** With no key to go on, DynamoDB reads the whole table, page by page. The work grows with the size of the **table**.

**The filter trap.** A **filter expression** is applied *after* items are read. It shrinks what you get back, but you still pay for everything read. A Scan of a million orders that returns three still reads a million. You pay in **read capacity**: the read work DynamoDB charges for.

**Rule of thumb.**
- Questions the app asks often must be Queries. Shape the keys around them, or add a **secondary index** (a copy of the table keyed differently) whose key matches the question.
- Scans are fine for small tables, one-off exports and rare admin jobs.

> A Query uses one partition key value to jump to one partition and read only matching items, so its cost tracks the result. A Scan reads every item; filters drop results only after reading, so you pay for the whole table. Frequent questions must become Queries.
